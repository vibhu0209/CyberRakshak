import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fraudDetectionService } from './FraudDetectionService';
import VoiceAssistantService from './VoiceAssistantService';
import LanguageService from './LanguageService';

class RealSMSListener {
  constructor() {
    this.eventEmitter = null;
    this.isListening = false;
    this.setupSMSListener();
  }

  setupSMSListener() {
    try {
      if (Platform.OS === 'android') {
        const { SmsRetriever } = NativeModules;
        if (SmsRetriever) {
          this.eventEmitter = new NativeEventEmitter(SmsRetriever);
          this.startListening();
        }
      }
    } catch (error) {
      console.error('Error setting up SMS listener:', error);
    }
  }

  startListening() {
    if (this.eventEmitter && !this.isListening) {
      this.eventEmitter.addListener('SMSReceived', this.handleSMSReceived.bind(this));
      this.isListening = true;
      console.log('SMS listener started');
    }
  }

  stopListening() {
    if (this.eventEmitter && this.isListening) {
      this.eventEmitter.removeAllListeners('SMSReceived');
      this.isListening = false;
      console.log('SMS listener stopped');
    }
  }

  async handleSMSReceived(smsData) {
    try {
      console.log('SMS received:', smsData);
      
      // Analyze the SMS immediately
      const analysis = await fraudDetectionService.analyzeMessage(
        smsData.body, 
        smsData.sender || 'Unknown'
      );

      // Store in history
      await this.saveToHistory(smsData, analysis);

      // Play voice alert based on result
      await this.playVoiceAlert(analysis);

      // Show notification (you can implement this)
      this.showNotification(smsData, analysis);

    } catch (error) {
      console.error('Error handling SMS:', error);
    }
  }

  async saveToHistory(smsData, analysis) {
    try {
      const historyItem = {
        id: Date.now().toString(),
        message: smsData.body,
        sender: smsData.sender || 'Unknown',
        prediction: analysis.prediction,
        confidence: analysis.confidence,
        reason: analysis.reason,
        timestamp: new Date().toISOString(),
        source: 'auto_scan'
      };

      const existingHistory = await AsyncStorage.getItem('analysis_history');
      const history = existingHistory ? JSON.parse(existingHistory) : [];
      history.unshift(historyItem);
      
      // Keep only last 100 items
      if (history.length > 100) {
        history.splice(100);
      }
      
      await AsyncStorage.setItem('analysis_history', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving SMS to history:', error);
    }
  }

  async playVoiceAlert(analysis) {
    try {
      const isFraud = analysis.prediction === 'spam';
      const message = isFraud 
        ? LanguageService.getVoiceText('fraud')
        : LanguageService.getVoiceText('safe');
      
      await VoiceAssistantService.speak(message);
    } catch (error) {
      console.error('Error playing voice alert:', error);
    }
  }

  showNotification(smsData, analysis) {
    // This would show a system notification
    // For now, just log it
    console.log('Notification:', {
      title: analysis.prediction === 'spam' ? '🚨 Fraud Alert!' : '✅ Safe Message',
      body: `From: ${smsData.sender}\n${smsData.body.substring(0, 50)}...`,
      analysis: analysis
    });
  }

  // Manual SMS scanning for recent messages
  async scanRecentSMS() {
    try {
      if (Platform.OS === 'android') {
        const { SmsRetriever } = NativeModules;
        if (SmsRetriever) {
          const smsMessages = await SmsRetriever.getRecentSMS(10); // Get last 10 messages
          return smsMessages || [];
        }
      }
      return [];
    } catch (error) {
      console.error('Error scanning recent SMS:', error);
      return [];
    }
  }

  // Cleanup
  destroy() {
    this.stopListening();
  }
}

export default new RealSMSListener();
