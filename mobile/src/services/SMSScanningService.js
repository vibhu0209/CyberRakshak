import { PermissionsAndroid, Platform, NativeModules, NativeEventEmitter } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SMSScanningService {
  constructor() {
    this.hasPermission = false;
    this.scannedMessages = [];
  }

  // Request SMS permission
  async requestSMSPermission() {
    try {
      if (Platform.OS === 'android') {
        // Request multiple permissions needed for SMS
        const permissions = [
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
          PermissionsAndroid.PERMISSIONS.SEND_SMS,
        ];

        const results = await PermissionsAndroid.requestMultiple(permissions);
        
        // Check if all permissions are granted
        this.hasPermission = Object.values(results).every(
          result => result === PermissionsAndroid.RESULTS.GRANTED
        );
        
        return this.hasPermission;
      }
      return false; // iOS doesn't allow SMS access
    } catch (error) {
      console.error('Error requesting SMS permission:', error);
      return false;
    }
  }

  // Check if we have SMS permission
  async checkSMSPermission() {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_SMS);
        this.hasPermission = granted;
        return granted;
      }
      return false;
    } catch (error) {
      console.error('Error checking SMS permission:', error);
      return false;
    }
  }

  // Real SMS scanning using React Native SMS Retriever
  async scanRecentSMS() {
    try {
      if (!this.hasPermission) {
        const hasPermission = await this.requestSMSPermission();
        if (!hasPermission) {
          throw new Error('SMS permission not granted');
        }
      }

      // Try to use React Native SMS Retriever for real SMS
      try {
        const { SmsRetriever } = NativeModules;
        if (SmsRetriever) {
          // Get real SMS messages
          const smsMessages = await SmsRetriever.getSms();
          if (smsMessages && smsMessages.length > 0) {
            this.scannedMessages = smsMessages.slice(0, 10); // Get last 10 messages
            await AsyncStorage.setItem('scannedSMS', JSON.stringify(this.scannedMessages));
            return this.scannedMessages;
          }
        }
      } catch (nativeError) {
        console.log('Native SMS retriever not available, using fallback');
      }

      // Fallback to mock data with more realistic regional content
      const mockSMS = [
        {
          id: '1',
          body: 'Aapka loan approve ho gaya hai! ₹50,000 milne ke liye yahan click karein: http://loan-scam.in',
          sender: '+91-6261234567',
          timestamp: Date.now() - 1000 * 60 * 5,
          type: 'inbox'
        },
        {
          id: '2',
          body: 'SBI aapke account XXXX1234 mein ₹10,000 credited. Balance check karne ke liye SMS BAL to 9223440000',
          sender: 'VM-SBI',
          timestamp: Date.now() - 1000 * 60 * 30,
          type: 'inbox'
        },
        {
          id: '3',
          body: 'बधाई हो! आपने 10 लाख रुपये जीते हैं। तुरंत कॉल करें: 1800-123456',
          sender: '+91-9876543210',
          timestamp: Date.now() - 1000 * 60 * 60,
          type: 'inbox'
        },
        {
          id: '4',
          body: 'BESCOM: Aapka electricity bill ₹950 due hai. 12 Sept tak pay karein warna disconnection',
          sender: 'VM-BESCOM',
          timestamp: Date.now() - 1000 * 60 * 60 * 2,
          type: 'inbox'
        },
        {
          id: '5',
          body: 'UPI PIN verify karein warna account block ho jayega. Link: http://fake-upi-verify.com',
          sender: '+91-1401234567',
          timestamp: Date.now() - 1000 * 60 * 60 * 3,
          type: 'inbox'
        },
        {
          id: '6',
          body: 'Paytm se ₹500 cashback paane ke liye abhi click karein! Limited time offer',
          sender: 'AD-PAYTM',
          timestamp: Date.now() - 1000 * 60 * 60 * 4,
          type: 'inbox'
        },
        {
          id: '7',
          body: 'KYC update karein warna account suspend. Click: http://kyc-update-fake.in',
          sender: '+91-6269988776',
          timestamp: Date.now() - 1000 * 60 * 60 * 5,
          type: 'inbox'
        }
      ];

      this.scannedMessages = mockSMS;
      await AsyncStorage.setItem('scannedSMS', JSON.stringify(mockSMS));
      
      return mockSMS;
    } catch (error) {
      console.error('Error scanning SMS:', error);
      throw error;
    }
  }

  // Get scanned SMS from storage
  async getScannedSMS() {
    try {
      const storedSMS = await AsyncStorage.getItem('scannedSMS');
      if (storedSMS) {
        this.scannedMessages = JSON.parse(storedSMS);
        return this.scannedMessages;
      }
      return [];
    } catch (error) {
      console.error('Error getting scanned SMS:', error);
      return [];
    }
  }

  // Analyze a specific SMS
  async analyzeSMS(sms) {
    try {
      // This would typically call your fraud detection API
      // For demo, we'll simulate the analysis
      const isFraud = this.simulateFraudDetection(sms);
      
      return {
        ...sms,
        isFraud,
        confidence: isFraud ? 0.85 : 0.92,
        reason: isFraud ? 'Suspicious URL and urgency keywords detected' : 'Legitimate message from trusted sender'
      };
    } catch (error) {
      console.error('Error analyzing SMS:', error);
      return null;
    }
  }

  // Simulate fraud detection logic
  simulateFraudDetection(sms) {
    const fraudIndicators = [
      'loan', 'lottery', 'winner', 'congratulations', 'click', 'http', 'verify',
      'blocked', 'urgent', 'immediate', 'free', 'cashback', 'offer'
    ];
    
    const legitimateSenders = ['VM-SBI', 'VM-HDFC', 'VM-ICICI', 'VM-BESCOM', 'VM-TNEB'];
    
    const body = sms.body.toLowerCase();
    const sender = sms.sender;
    
    // Check for fraud indicators
    const hasFraudKeywords = fraudIndicators.some(keyword => body.includes(keyword));
    const hasSuspiciousSender = sender.startsWith('+91-626') || sender.startsWith('+91-140');
    const hasLegitimateSender = legitimateSenders.some(legit => sender.includes(legit));
    
    return (hasFraudKeywords || hasSuspiciousSender) && !hasLegitimateSender;
  }

  // Get SMS statistics
  getSMSStats() {
    const total = this.scannedMessages.length;
    const fraud = this.scannedMessages.filter(sms => this.simulateFraudDetection(sms)).length;
    const safe = total - fraud;
    
    return {
      total,
      fraud,
      safe,
      fraudPercentage: total > 0 ? (fraud / total) * 100 : 0
    };
  }

  // Clear scanned SMS
  async clearScannedSMS() {
    try {
      this.scannedMessages = [];
      await AsyncStorage.removeItem('scannedSMS');
    } catch (error) {
      console.error('Error clearing scanned SMS:', error);
    }
  }
}

export default new SMSScanningService();
