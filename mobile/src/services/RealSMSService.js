import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fraudDetectionService } from './FraudDetectionService';
import VoiceAssistantService from './VoiceAssistantService';
import LanguageService from './LanguageService';
import * as Notifications from 'expo-notifications';
import { encryptData, decryptData } from './EncryptionService';

class RealSMSService {
  constructor() {
    this.hasPermission = false;
    this.isListening = false;
    // Detect availability via actual JS module function from react-native-get-sms-android
    this.nativeAvailable = Platform.OS === 'android' && typeof SmsAndroid?.list === 'function';
    this.setupNotifications();
  }

  async setupNotifications() {
    try {
      await Notifications.requestPermissionsAsync();
      await Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    } catch (error) {
      console.error('Error setting up notifications:', error);
    }
  }

  // Whether native SMS access is available (requires Dev Build)
  isNativeAvailable() {
    // Re-evaluate dynamically in case module loads after startup
    return Platform.OS === 'android' && typeof SmsAndroid?.list === 'function';
  }

  // Request comprehensive SMS permissions
  async requestSMSPermissions() {
    try {
      if (Platform.OS === 'android') {
        const permissions = [
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
          PermissionsAndroid.PERMISSIONS.SEND_SMS,
          PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
        ];

        const results = await PermissionsAndroid.requestMultiple(permissions);
        
        this.hasPermission = Object.values(results).every(
          result => result === PermissionsAndroid.RESULTS.GRANTED
        );

        if (!this.hasPermission) {
          Alert.alert(
            'Permission Required',
            'CyberRakshak needs SMS access to protect you from fraud. Please enable permissions in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Settings', onPress: () => this.openAppSettings() }
            ]
          );
        }

        return this.hasPermission;
      }
      return false;
    } catch (error) {
      console.error('Error requesting SMS permissions:', error);
      return false;
    }
  }

  // Normalize native SMS shape to { id, sender, body, timestamp }
  normalizeMessages(messages) {
    return (messages || []).map((m, idx) => ({
      id: m._id?.toString?.() || m.id?.toString?.() || `${Date.now()}-${idx}`,
      sender: m.address || m.sender || 'Unknown',
      body: m.body || m.msg || '',
      timestamp: m.date || m.timestamp || Date.now(),
    }));
  }

  // Open app settings for permission management
  openAppSettings() {
    try {
      Linking.openSettings();
    } catch (e) {
      console.log('Opening app settings...');
    }
  }

  // Get real SMS messages from device
  async getRealSMSMessages(limit = 20) {
    try {
      if (!this.hasPermission) {
        const hasPermission = await this.requestSMSPermissions();
        if (!hasPermission) {
          // Do not fallback to mock; return empty so UI can prompt user properly
          return [];
        }
      }

      if (Platform.OS === 'android') {
        // Use react-native-get-sms-android to get real SMS
        const filter = {
          box: 'inbox',
          indexFrom: 0,
          maxCount: limit,
        };

        const messages = await new Promise((resolve, reject) => {
          SmsAndroid.list(JSON.stringify(filter), fail => reject(new Error(fail)), (count, smsList) => {
            try {
              const parsed = JSON.parse(smsList);
              resolve(this.normalizeMessages(parsed));
            } catch (e) {
              resolve([]);
            }
          });
        });
        
        // Encrypt and store messages
        const encryptedMessages = await Promise.all(
          messages.map(async (msg) => ({
            ...msg,
            body: await encryptData(msg.body),
            sender: await encryptData(msg.sender),
          }))
        );

        await AsyncStorage.setItem('encrypted_sms', JSON.stringify(encryptedMessages));
        return messages; // Return decrypted for display
      }
      
      return [];
    } catch (error) {
      console.error('Error getting real SMS:', error);
      // Do not fallback to mock on errors; return empty to avoid confusion
      return [];
    }
  }

  // Mock SMS data with realistic regional content
  getMockSMSData() {
    return [
      {
        _id: '1',
        address: '+91-6261234567',
        body: 'Aapka loan approve ho gaya hai! ₹50,000 milne ke liye yahan click karein: http://loan-scam.in',
        date: Date.now() - 1000 * 60 * 5,
        date_sent: Date.now() - 1000 * 60 * 5,
        read: 1,
        status: -1,
        type: 1
      },
      {
        _id: '2',
        address: 'VM-SBI',
        body: 'SBI aapke account XXXX1234 mein ₹10,000 credited. Balance check karne ke liye SMS BAL to 9223440000',
        date: Date.now() - 1000 * 60 * 30,
        date_sent: Date.now() - 1000 * 60 * 30,
        read: 1,
        status: -1,
        type: 1
      },
      {
        _id: '3',
        address: '+91-9876543210',
        body: 'बधाई हो! आपने 10 लाख रुपये जीते हैं। तुरंत कॉल करें: 1800-123456',
        date: Date.now() - 1000 * 60 * 60,
        date_sent: Date.now() - 1000 * 60 * 60,
        read: 1,
        status: -1,
        type: 1
      },
      {
        _id: '4',
        address: 'VM-BESCOM',
        body: 'BESCOM: Aapka electricity bill ₹950 due hai. 12 Sept tak pay karein warna disconnection',
        date: Date.now() - 1000 * 60 * 60 * 2,
        date_sent: Date.now() - 1000 * 60 * 60 * 2,
        read: 1,
        status: -1,
        type: 1
      },
      {
        _id: '5',
        address: '+91-1401234567',
        body: 'UPI PIN verify karein warna account block ho jayega. Link: http://fake-upi-verify.com',
        date: Date.now() - 1000 * 60 * 60 * 3,
        date_sent: Date.now() - 1000 * 60 * 60 * 3,
        read: 1,
        status: -1,
        type: 1
      }
    ];
  }

  // Analyze SMS message for fraud
  async analyzeSMS(sms) {
    try {
      const analysis = await fraudDetectionService.analyzeMessage(
        sms.body,
        sms.sender || 'Unknown'
      );

      // Store analysis with encryption
      const analysisData = {
        id: sms.id || sms._id,
        message: sms.body,
        sender: sms.sender,
        prediction: analysis.prediction,
        confidence: analysis.confidence,
        reason: analysis.reason,
        timestamp: new Date().toISOString(),
        isFraud: analysis.prediction === 'spam'
      };

      // Encrypt and store
      const encryptedAnalysis = await encryptData(JSON.stringify(analysisData));
      await AsyncStorage.setItem(`analysis_${sms._id}`, encryptedAnalysis);

      // Show notification if fraud detected
      if (analysis.prediction === 'spam') {
        await this.showFraudNotification(sms, analysis);
        await this.playFraudAlert(analysis);
      }

      return analysis;
    } catch (error) {
      console.error('Error analyzing SMS:', error);
      return null;
    }
  }

  // Show fraud notification
  async showFraudNotification(sms, analysis) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Fraud Alert!',
          body: `Suspicious message from ${sms.address}`,
          data: { smsId: sms._id, analysis },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  // Play fraud alert voice
  async playFraudAlert(analysis) {
    try {
      const fraudText = LanguageService.getVoiceText('fraud');
      await VoiceAssistantService.speak(fraudText);
    } catch (error) {
      console.error('Error playing fraud alert:', error);
    }
  }

  // Scan all recent SMS for fraud
  async scanAllSMS() {
    try {
      const messages = await this.getRealSMSMessages(50);
      const results = [];

      for (const sms of messages) {
        const analysis = await this.analyzeSMS(sms);
        if (analysis) {
          results.push({
            sms,
            analysis,
            timestamp: new Date(sms.date).toISOString()
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error scanning all SMS:', error);
      return [];
    }
  }

  // Get fraud statistics
  async getFraudStats() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const analysisKeys = keys.filter(key => key.startsWith('analysis_'));
      
      let total = 0;
      let fraudCount = 0;

      for (const key of analysisKeys) {
        const encryptedData = await AsyncStorage.getItem(key);
        if (encryptedData) {
          const decryptedData = JSON.parse(await decryptData(encryptedData));
          total++;
          if (decryptedData.isFraud) {
            fraudCount++;
          }
        }
      }

      return {
        total,
        fraud: fraudCount,
        safe: total - fraudCount,
        fraudPercentage: total > 0 ? (fraudCount / total) * 100 : 0
      };
    } catch (error) {
      console.error('Error getting fraud stats:', error);
      return { total: 0, fraud: 0, safe: 0, fraudPercentage: 0 };
    }
  }

  // Clear all data (privacy compliance)
  async clearAllData() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const analysisKeys = keys.filter(key => 
        key.startsWith('analysis_') || 
        key.startsWith('encrypted_sms') ||
        key === 'analysis_history'
      );

      await Promise.all(analysisKeys.map(key => AsyncStorage.removeItem(key)));
      console.log('All data cleared for privacy compliance');
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}

export default new RealSMSService();
