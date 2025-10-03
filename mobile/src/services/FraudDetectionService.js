import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.29.219:8000';

class FraudDetectionService {
  constructor() {
    this.isOnline = true;
    this.offlineModel = null;
  }

  // Check if device is online
  async checkNetworkStatus() {
    try {
      const response = await fetch(`${API_BASE_URL}/`, { timeout: 3000 });
      this.isOnline = response.ok;
      return this.isOnline;
    } catch (error) {
      this.isOnline = false;
      return false;
    }
  }

  // Analyze message using online API or offline model
  async analyzeMessage(message, sender = 'Unknown') {
    const isOnline = await this.checkNetworkStatus();
    
    if (isOnline) {
      return await this.analyzeOnline(message, sender);
    } else {
      return await this.analyzeOffline(message, sender);
    }
  }

  // Online analysis using FastAPI backend
  async analyzeOnline(message, sender) {
    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, {
        message,
        sender
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      return {
        prediction: response.data.prediction,
        confidence: response.data.confidence,
        reason: response.data.reason,
        sender: response.data.sender,
        method: 'online'
      };
    } catch (error) {
      console.error('Online analysis failed:', error);
      // Fallback to offline analysis
      return await this.analyzeOffline(message, sender);
    }
  }

  // Offline analysis using local rules and patterns
  async analyzeOffline(message, sender) {
    try {
      const analysis = this.performOfflineAnalysis(message, sender);
      return {
        ...analysis,
        method: 'offline'
      };
    } catch (error) {
      console.error('Offline analysis failed:', error);
      // Return safe default
      return {
        prediction: 'ham',
        confidence: 0.5,
        reason: 'Unable to analyze - using safe default',
        sender,
        method: 'offline'
      };
    }
  }

  // Offline fraud detection using pattern matching
  performOfflineAnalysis(message, sender) {
    let spamScore = 0;
    let reasons = [];

    const text = message.toLowerCase();

    // URL detection
    const urlPattern = /https?:\/\/[^\s]+/gi;
    if (urlPattern.test(message)) {
      spamScore += 3;
      reasons.push('Suspicious URL detected');
    }

    // Multi-language urgency/scam keywords
    const urgencyWords = [
      // English keywords
      'urgent', 'immediate', 'lottery', 'winner', 'free', 'loan', 'subsidy',
      'congratulations', 'claim', 'limited', 'offer', 'cashback', 'reward',
      'verify', 'update', 'block', 'deactivate', 'penalty', 'fine',
      
      // Hindi keywords
      'अति आवश्यक', 'तुरंत', 'लॉटरी', 'जीत', 'मुफ्त', 'लोन', 'सब्सिडी',
      'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
      
      // Punjabi keywords
      'ਤੁਰੰਤ', 'ਲਾਟਰੀ', 'ਮੁਫ਼ਤ', 'ਜਿੱਤ', 'ਲੋਨ', 'ਸਬਸਿਡੀ',
      'ਬਧਾਈ', 'ਕਲੇਮ', 'ਸੀਮਿਤ', 'ਔਫਰ', 'ਕੈਸ਼ਬੈਕ', 'ਇਨਾਮ',
      
      // Bhojpuri keywords
      'तुरंत', 'लॉटरी', 'मुफ्त', 'जीत', 'लोन', 'सब्सिडी',
      'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
      
      // Haryanvi keywords
      'तुरंत', 'लॉटरी', 'मुफ्त', 'जीत', 'लोन', 'सब्सिडी',
      'बधाई', 'क्लेम', 'सीमित', 'ऑफर', 'कैशबैक', 'इनाम',
      
      // Tamil keywords
      'அவசரம்', 'லாட்டரி', 'இலவசம்', 'வெற்றி', 'கடன்', 'உதவித்தொகை',
      'வாழ்த்துக்கள்', 'கோரிக்கை', 'வரம்பு', 'சலுகை', 'பணத்திரும்பம்', 'வெகுமதி',
      
      // Telugu keywords
      'అత్యవసరం', 'లాటరీ', 'ఉచితం', 'విజయం', 'లోన్', 'సబ్సిడీ',
      'అభినందనలు', 'క్లెయిమ్', 'పరిమితి', 'ఆఫర్', 'క్యాష్‌బ్యాక్', 'బహుమతి',
      
      // Kannada keywords
      'ತುರ್ತು', 'ಲಾಟರಿ', 'ಉಚಿತ', 'ವಿಜಯ', 'ಲೋನ್', 'ಸಬ್ಸಿಡಿ',
      'ಅಭಿನಂದನೆಗಳು', 'ಕ್ಲೇಮ್', 'ಮಿತಿ', 'ಆಫರ್', 'ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್', 'ಬಹುಮಾನ',
      
      // Malayalam keywords
      'അത്യാവശ്യം', 'ലോട്ടറി', 'സൗജന്യം', 'വിജയം', 'ലോൺ', 'സബ്സിഡി',
      'അഭിനന്ദനങ്ങൾ', 'ക്ലെയിം', 'പരിമിതി', 'ഓഫർ', 'കാഷ്‌ബാക്ക്', 'പ്രതിഫലം'
    ];

    const urgencyCount = urgencyWords.filter(word => text.includes(word)).length;
    if (urgencyCount > 0) {
      spamScore += urgencyCount;
      reasons.push(`${urgencyCount} urgency/scam keywords detected`);
    }

    // Sender validation
    const legitSenders = [
      'VM-SBI', 'VM-HDFC', 'VM-ICICI', 'VM-PNB', 'VM-AXIS', 'VM-KOTAK',
      'AD-PAYTM', 'AD-PHONEPE', 'AD-GPAY', 'AD-BHIM', 'AD-AMAZON',
      'VM-BESCOM', 'VM-TNEB', 'VM-MSEB', 'VM-DELHI', 'VM-MUMBAI'
    ];

    const suspiciousPatterns = [
      /\+91-626/, /\+91-140/, /\+91-180/, /\+91-190/, /\+91-191/,
      /\+91-192/, /\+91-193/, /\+91-194/, /\+91-195/, /\+91-196/,
      /\+91-197/, /\+91-198/, /\+91-199/
    ];

    if (legitSenders.some(legit => sender.includes(legit))) {
      spamScore -= 2;
      reasons.push('Legitimate sender detected');
    } else if (suspiciousPatterns.some(pattern => pattern.test(sender))) {
      spamScore += 2;
      reasons.push('Suspicious sender number');
    }

    // Account masking patterns
    const maskPatterns = [
      /XXXX[0-9]{4}/, /[0-9]{4}XXXX/, /\*{4}[0-9]{4}/, /[0-9]{4}\*{4}/,
      /account.*XXXX/i, /a\/c.*XXXX/i, /खाता.*XXXX/i
    ];

    if (maskPatterns.some(pattern => pattern.test(message))) {
      spamScore += 1;
      reasons.push('Account masking pattern detected');
    }

    // Gibberish detection (for mixed scripts)
    const gibberishPattern = /[क-ह]{3,}[a-z]{3,}|[a-z]{3,}[क-ह]{3,}/;
    if (gibberishPattern.test(message)) {
      spamScore += 2;
      reasons.push('Mixed script gibberish detected');
    }

    // Determine prediction
    const prediction = spamScore >= 2 ? 'spam' : 'ham';
    const confidence = Math.min(0.95, Math.max(0.1, Math.abs(spamScore) / 5));

    return {
      prediction,
      confidence,
      reason: reasons.length > 0 ? reasons.join(' + ') : 'Text pattern analysis',
      sender
    };
  }

  // Report fraud to backend
  async reportFraud(message, sender, category) {
    try {
      const isOnline = await this.checkNetworkStatus();
      
      if (isOnline) {
        await axios.post(`${API_BASE_URL}/report`, {
          message,
          sender,
          category
        });
      } else {
        // Store locally for later sync
        await this.storeLocalReport(message, sender, category);
      }
      
      return { success: true, synced: isOnline };
    } catch (error) {
      console.error('Report failed:', error);
      // Store locally as fallback
      await this.storeLocalReport(message, sender, category);
      return { success: true, synced: false };
    }
  }

  // Store report locally for later sync
  async storeLocalReport(message, sender, category) {
    try {
      const reports = await AsyncStorage.getItem('pending_reports');
      const pendingReports = reports ? JSON.parse(reports) : [];
      
      pendingReports.push({
        message,
        sender,
        category,
        timestamp: new Date().toISOString()
      });
      
      await AsyncStorage.setItem('pending_reports', JSON.stringify(pendingReports));
    } catch (error) {
      console.error('Error storing local report:', error);
    }
  }

  // Sync pending reports when online
  async syncPendingReports() {
    try {
      const isOnline = await this.checkNetworkStatus();
      if (!isOnline) return { synced: 0 };

      const reports = await AsyncStorage.getItem('pending_reports');
      if (!reports) return { synced: 0 };

      const pendingReports = JSON.parse(reports);
      let syncedCount = 0;

      for (const report of pendingReports) {
        try {
          await axios.post(`${API_BASE_URL}/report`, report);
          syncedCount++;
        } catch (error) {
          console.error('Failed to sync report:', error);
        }
      }

      // Clear synced reports
      if (syncedCount > 0) {
        const remainingReports = pendingReports.slice(syncedCount);
        await AsyncStorage.setItem('pending_reports', JSON.stringify(remainingReports));
      }

      return { synced: syncedCount };
    } catch (error) {
      console.error('Error syncing reports:', error);
      return { synced: 0 };
    }
  }

  // Get analysis history
  async getHistory() {
    try {
      const history = await AsyncStorage.getItem('analysis_history');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting history:', error);
      return [];
    }
  }

  // Clear history
  async clearHistory() {
    try {
      await AsyncStorage.removeItem('analysis_history');
      return true;
    } catch (error) {
      console.error('Error clearing history:', error);
      return false;
    }
  }
}

export const fraudDetectionService = new FraudDetectionService();
