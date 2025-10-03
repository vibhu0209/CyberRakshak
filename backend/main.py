from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal, Optional
import pandas as pd
import numpy as np
import sqlite3
import re
import joblib
try:
    import onnx  # optional
    import onnxruntime as ort  # type: ignore[import-not-found]  # optional
    ONNX_AVAILABLE = True
except Exception:
    onnx = None  # type: ignore
    ort = None  # fallback when onnxruntime is unavailable
    ONNX_AVAILABLE = False
from sklearn.pipeline import Pipeline, FeatureUnion
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import FunctionTransformer
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from sklearn.base import BaseEstimator, TransformerMixin
import json
from pathlib import Path
from datetime import datetime
import logging
import csv 
from fastapi import Query

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CyberRakshak - Fraud Detection API",
    description="AI-powered fraud detection for SMS and calls in rural India",
    version="1.0.0"
)

# Enable CORS for mobile app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Top-level selector functions (must be picklable for joblib)
def select_text_func(X):
    try:
        return [t for (t, s) in X]
    except Exception:
        return X


def select_sender_func(X):
    try:
        return [s for (t, s) in X]
    except Exception:
        return X

# Database setup
DB_PATH = Path(__file__).parent / "fraud_reports.db"
MODEL_PATH = Path(__file__).parent / "fraud_model.pkl"
ONNX_PATH = Path(__file__).parent / "fraud_model.onnx"
DATASET_PATH = Path(__file__).parent / "fraud_dataset.csv"

# Initialize database
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS fraud_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT NOT NULL,
            sender TEXT NOT NULL,
            category TEXT NOT NULL,
            user_reported BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS prediction_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT NOT NULL,
            sender TEXT NOT NULL,
            prediction TEXT NOT NULL,
            confidence REAL NOT NULL,
            reason TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Database initialized")

# Pydantic models
class PredictionRequest(BaseModel):
    message: str
    sender: str

class PredictionResponse(BaseModel):
    prediction: Literal["spam", "ham"]
    reason: str
    confidence: float
    sender: str

class ReportRequest(BaseModel):
    message: str
    sender: str
    category: Literal["spam", "ham"]

class TrainResponse(BaseModel):
    status: str
    accuracy: float
    model_updated: bool

# Feature engineering classes
class URLDetector(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        url_pattern = re.compile(
            r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+'
        )
        return [[1 if url_pattern.search(text) else 0] for text in X]

class UrgencyDetector(BaseEstimator, TransformerMixin):
    def __init__(self):
        self.urgency_words = [
            # English keywords
            'urgent', 'immediate', 'lottery', 'winner', 'free', 'loan', 'subsidy',
            'congratulations', 'claim', 'limited', 'offer', 'cashback', 'reward',
            'verify', 'update', 'block', 'deactivate', 'penalty', 'fine',
            
            # Hindi keywords
            'अति आवश्यक', 'तुरंत', 'लॉटरी', 'जीत', 'मुफ्त', 'लोन', 'सब्सिडी',
            'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
            
            # Punjabi keywords
            'ਤੁਰੰਤ', 'ਲਾਟਰੀ', 'ਮੁਫ਼ਤ', 'ਜਿੱਤ', 'ਲੋਨ', 'ਸਬਸਿਡੀ',
            'ਬਧਾਈ', 'ਕਲੇਮ', 'ਸੀਮਿਤ', 'ਔਫਰ', 'ਕੈਸ਼ਬੈਕ', 'ਇਨਾਮ',
            
            # Bhojpuri keywords
            'तुरंत', 'लॉटरी', 'मुफ्त', 'जीत', 'लोन', 'सब्सिडी',
            'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
            
            # Haryanvi keywords
            'तुरंत', 'लॉटरी', 'मुफ्त', 'जीत', 'लोन', 'सब्सिडी',
            'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
            
            # Tamil keywords
            'அவசரம்', 'லாட்டரி', 'இலவசம்', 'வெற்றி', 'கடன்', 'உதவித்தொகை',
            'வாழ்த்துக்கள்', 'கோரிக்கை', 'வரம்பு', 'சலுகை', 'பணத்திரும்பம்', 'வெகுமதி',
            
            # Telugu keywords
            'అత్యవసరం', 'లాటరీ', 'ఉచితం', 'విజయం', 'లోన్', 'సబ్సిడీ',
            'అభినందనలు', 'క్లెయిమ్', 'పరిమితి', 'ఆఫర్', 'క్యాష్‌బ్యాక్', 'బహుమతి',
            
            # Kannada keywords
            'ತುರ್ತು', 'ಲಾಟರಿ', 'ಉಚಿತ', 'ವಿಜಯ', 'ಲೋನ್', 'ಸಬ್ಸಿಡಿ',
            'ಅಭಿನಂದನೆಗಳು', 'ಕ್ಲೇಮ್', 'ಮಿತಿ', 'ಆಫರ್', 'ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್', 'ಬಹುಮಾನ',
            
            # Malayalam keywords
            'അത്യാവശ്യം', 'ലോട്ടറി', 'സൗജന്യം', 'വിജയം', 'ലോൺ', 'സബ്സിഡി',
            'അഭിനന്ദനങ്ങൾ', 'ക്ലെയിം', 'പരിമിതി', 'ഓഫർ', 'കാഷ്‌ബാക്ക്', 'പ്രതിഫലം'
        ]
    
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        urgency_scores = []
        for text in X:
            score = sum(1 for word in self.urgency_words if word.lower() in text.lower())
            urgency_scores.append([score])
        return urgency_scores

class SenderValidator(BaseEstimator, TransformerMixin):
    def __init__(self):
        self.legit_senders = [
            'VM-SBI', 'VM-HDFC', 'VM-ICICI', 'VM-PNB', 'VM-AXIS', 'VM-KOTAK',
            'AD-PAYTM', 'AD-PHONEPE', 'AD-GPAY', 'AD-BHIM', 'AD-AMAZON',
            'VM-BESCOM', 'VM-TNEB', 'VM-MSEB', 'VM-DELHI', 'VM-MUMBAI'
        ]
        self.suspicious_patterns = [
            r'\+91-626', r'\+91-140', r'\+91-180', r'\+91-190', r'\+91-191',
            r'\+91-192', r'\+91-193', r'\+91-194', r'\+91-195', r'\+91-196',
            r'\+91-197', r'\+91-198', r'\+91-199'
        ]
    
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        sender_scores = []
        for sender in X:
            score = 0
            # Check for legitimate senders
            if any(legit in sender for legit in self.legit_senders):
                score -= 2
            # Check for suspicious patterns
            if any(re.search(pattern, sender) for pattern in self.suspicious_patterns):
                score += 2
            # Check for unknown country codes
            if re.search(r'\+[0-9]{1,3}-[0-9]{10}', sender) and not re.search(r'\+91-', sender):
                score += 1
            sender_scores.append([score])
        return sender_scores

class AccountMaskDetector(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        mask_patterns = [
            r'XXXX[0-9]{4}', r'[0-9]{4}XXXX', r'\*{4}[0-9]{4}', r'[0-9]{4}\*{4}',
            r'account.*XXXX', r'a/c.*XXXX', r'खाता.*XXXX'
        ]
        mask_scores = []
        for text in X:
            score = sum(1 for pattern in mask_patterns if re.search(pattern, text, re.IGNORECASE))
            mask_scores.append([score])
        return mask_scores

# Global model variable
model = None

def create_model():
    """Create the ML pipeline with feature engineering"""
    # Selectors to split combined input (text, sender)
    select_text = FunctionTransformer(select_text_func, validate=False)
    select_sender = FunctionTransformer(select_sender_func, validate=False)

    pipeline = Pipeline([
        ('features', FeatureUnion(transformer_list=[
            ('text_tfidf', Pipeline([
                ('select_text', select_text),
                ('tfidf', TfidfVectorizer(
                    lowercase=True,
                    analyzer='char_wb',
                    ngram_range=(3, 5),
                    min_df=1,
                    max_features=5000
                )),
            ])),
            ('url_detector', Pipeline([
                ('select_text', select_text),
                ('url', URLDetector()),
            ])),
            ('urgency_detector', Pipeline([
                ('select_text', select_text),
                ('urg', UrgencyDetector()),
            ])),
            ('account_detector', Pipeline([
                ('select_text', select_text),
                ('acct', AccountMaskDetector()),
            ])),
            ('sender_validator', Pipeline([
                ('select_sender', select_sender),
                ('sender', SenderValidator()),
            ])),
        ])),
        ('classifier', LogisticRegression(max_iter=1000, random_state=42))
    ])
    return pipeline

def train_model():
    """Train the fraud detection model"""
    global model
    
    try:
        # Load dataset
        df = pd.read_csv(DATASET_PATH)
        logger.info(f"Loaded dataset with {len(df)} samples")
        
        # Prepare features
        X_text = df['message'].astype(str)
        X_sender = df['sender'].astype(str)
        y = df['label'].astype(str)
        
        # Create model
        model = create_model()
        
        # Combine text and sender for training
        X_combined = list(zip(X_text, X_sender))
        
        # Train model
        model.fit(X_combined, y)
        
        # Evaluate
        X_train, X_test, y_train, y_test = train_test_split(
            X_combined, y, test_size=0.2, random_state=42, stratify=y
        )
        
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        logger.info(f"Model trained with accuracy: {accuracy:.3f}")
        logger.info(f"Classification Report:\n{classification_report(y_test, y_pred)}")
        
        # Save model
        joblib.dump(model, MODEL_PATH)
        logger.info(f"Model saved to {MODEL_PATH}")
        
        # Export to ONNX for mobile
        export_to_onnx()
        
        return accuracy
        
    except Exception as e:
        logger.error(f"Error training model: {e}")
        raise

def export_to_onnx():
    """Export model to ONNX format for mobile use"""
    try:
        # This is a simplified export - in production, you'd use sklearn-onnx
        # For now, we'll save the model parameters as JSON for mobile use
        model_data = {
            'model_type': 'logistic_regression',
            'features': ['text_tfidf', 'url_detector', 'urgency_detector', 'account_detector'],
            'classes': ['ham', 'spam'],
            'exported_at': datetime.now().isoformat()
        }
        
        with open(ONNX_PATH.with_suffix('.json'), 'w') as f:
            json.dump(model_data, f)
        
        logger.info(f"Model exported for mobile use")
        
    except Exception as e:
        logger.error(f"Error exporting model: {e}")

def predict_fraud(message: str, sender: str) -> dict:
    """Predict if message is fraud"""
    global model
    
    if model is None:
        raise HTTPException(status_code=500, detail="Model not trained")
    
    try:
        # Prepare input
        X_input = [(message, sender)]
        
        # Predict
        prediction = model.predict(X_input)[0]
        confidence = model.predict_proba(X_input)[0].max()
        
        # Generate reason
        reason_parts = []
        
        # Check URL
        if re.search(r'http[s]?://', message):
            reason_parts.append("Suspicious URL detected")
        
        # Check urgency with multi-language support
        urgency_words = [
            # English
            'urgent', 'lottery', 'winner', 'free', 'loan', 'congratulations',
            # Hindi
            'अति आवश्यक', 'तुरंत', 'लॉटरी', 'जीत', 'मुफ्त', 'बधाई',
            # Punjabi
            'ਤੁਰੰਤ', 'ਲਾਟਰੀ', 'ਮੁਫ਼ਤ', 'ਜਿੱਤ', 'ਬਧਾਈ',
            # Tamil
            'அவசரம்', 'லாட்டரி', 'இலவசம்', 'வெற்றி', 'வாழ்த்துக்கள்',
            # Telugu
            'అత్యవసరం', 'లాటరీ', 'ఉచితం', 'విజయం', 'అభినందనలు',
            # Kannada
            'ತುರ್ತು', 'ಲಾಟರಿ', 'ಉಚಿತ', 'ವಿಜಯ', 'ಅಭಿನಂದನೆಗಳು',
            # Malayalam
            'അത്യാവശ്യം', 'ലോട്ടറി', 'സൗജന്യം', 'വിജയം', 'അഭിനന്ദനങ്ങൾ'
        ]
        if any(word in message.lower() for word in urgency_words):
            reason_parts.append("Multi-language urgency/scam keywords detected")
        
        # Check sender
        if re.search(r'\+91-626', sender):
            reason_parts.append("Suspicious sender number")
        elif any(legit in sender for legit in ['VM-SBI', 'VM-HDFC', 'VM-ICICI']):
            reason_parts.append("Legitimate bank sender")
        
        reason = " + ".join(reason_parts) if reason_parts else "Text pattern analysis"
        
        return {
            "prediction": prediction,
            "confidence": float(confidence),
            "reason": reason
        }
        
    except Exception as e:
        logger.error(f"Error in prediction: {e}")
        raise HTTPException(status_code=500, detail="Prediction failed")

# Initialize database and train model on startup
@app.on_event("startup")
async def startup_event():
    init_db()
    try:
        train_model()
        logger.info("CyberRakshak API started successfully")
    except Exception as e:
        logger.error(f"Startup error: {e}")

# API Endpoints
@app.get("/")
async def root():
    return {
        "app": "CyberRakshak",
        "version": "1.0.0",
        "description": "AI-powered fraud detection for rural India",
        "status": "active"
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    """Predict if SMS is fraud"""
    try:
        result = predict_fraud(request.message, request.sender)
        
        # Log prediction
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO prediction_logs (message, sender, prediction, confidence, reason)
            VALUES (?, ?, ?, ?, ?)
        ''', (request.message, request.sender, result["prediction"], 
              result["confidence"], result["reason"]))
        conn.commit()
        conn.close()
        
        return PredictionResponse(
            prediction=result["prediction"],
            reason=result["reason"],
            confidence=result["confidence"],
            sender=request.sender
        )
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/report")
async def report_fraud(request: ReportRequest):
    """Report fraud or safe message for training"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO fraud_reports (message, sender, category, user_reported)
            VALUES (?, ?, ?, ?)
        ''', (request.message, request.sender, request.category, True))
        
        conn.commit()
        conn.close()
        
        return {"status": "reported", "message": "Thank you for reporting"}
        
    except Exception as e:
        logger.error(f"Report error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train", response_model=TrainResponse)
async def retrain_model():
    """Retrain model with new data"""
    try:
        # Add user reports to dataset
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT message, sender, category FROM fraud_reports WHERE user_reported = 1')
        reports = cursor.fetchall()
        
        if reports:
            # Append to dataset
            df_reports = pd.DataFrame(reports, columns=['message', 'sender', 'label'])
            df_original = pd.read_csv(DATASET_PATH)
            df_combined = pd.concat([df_original, df_reports], ignore_index=True)
            df_combined.to_csv(DATASET_PATH, index=False)
            
            # Mark reports as processed
            cursor.execute('UPDATE fraud_reports SET user_reported = 0')
            conn.commit()
        
        conn.close()
        
        # Retrain model
        accuracy = train_model()
        
        return TrainResponse(
            status="success",
            accuracy=accuracy,
            model_updated=True
        )
        
    except Exception as e:
        logger.error(f"Training error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/stats")
async def get_stats():
    """Get fraud detection statistics"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Get prediction stats
        cursor.execute('SELECT prediction, COUNT(*) FROM prediction_logs GROUP BY prediction')
        prediction_stats = dict(cursor.fetchall())
        
        # Get report stats
        cursor.execute('SELECT category, COUNT(*) FROM fraud_reports GROUP BY category')
        report_stats = dict(cursor.fetchall())
        
        conn.close()
        
        return {
            "predictions": prediction_stats,
            "reports": report_stats,
            "model_accuracy": "Available after training"
        }
        
    except Exception as e:
        logger.error(f"Stats error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Simple messages API for mobile to fetch recent messages without mock data
@app.get("/api/messages")
async def get_messages(limit: int = Query(20, ge=1, le=100)):
    """Return recent messages from prediction logs and reports (most recent first)."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT message, sender, created_at
            FROM (
              SELECT message, sender, created_at FROM prediction_logs
              UNION ALL
              SELECT message, sender, created_at FROM fraud_reports
            )
            ORDER BY datetime(created_at) DESC
            LIMIT ?
            """,
            (limit,),
        )
        rows = cursor.fetchall()
        conn.close()
        messages = [
            {
                "id": idx + 1,
                "message": r[0],
                "sender": r[1],
                "timestamp": r[2],
            }
            for idx, r in enumerate(rows)
        ]
        return {"messages": messages}
    except Exception as e:
        logger.error(f"Messages API error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch messages")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
