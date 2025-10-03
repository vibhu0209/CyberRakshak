import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { fraudDetectionService } from '../services/FraudDetectionService';
import LanguageService from '../services/LanguageService';
import MultiLanguageService from '../services/MultiLanguageService';
import VoiceAssistantService from '../services/VoiceAssistantService';
import SMSScanningService from '../services/SMSScanningService';
import RealSMSListener from '../services/RealSMSListener';
import RealSMSService from '../services/RealSMSService';
import ThemeService from '../services/ThemeService';
// EncryptionService exports default + named helpers; not used directly here
import AnimatedButton from '../components/AnimatedButton';
import AnimatedCard from '../components/AnimatedCard';
import LoadingSpinner from '../components/LoadingSpinner';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [scannedSMS, setScannedSMS] = useState([]);
  const [showSMSList, setShowSMSList] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(false);
  const [fraudStats, setFraudStats] = useState({ total: 0, fraud: 0, safe: 0 });
  const { t } = useTranslation();
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const init = async () => {
      await LanguageService.initializeLanguage();
      await MultiLanguageService.initializeFromStorage?.();
      await ThemeService.initializeTheme();
      
      // Set theme
      const currentTheme = ThemeService.getCurrentTheme();
      setTheme(currentTheme);
      
      // Check network and load data
      await checkNetworkStatus();
      await loadScannedSMS();
      await loadFraudStats();
      
      // Start real SMS listener
      RealSMSListener.startListening();
      
      // Auto-scan SMS at startup for one-tap analysis
      try {
        const hasNative = RealSMSService.isNativeAvailable?.() || false;
        if (hasNative) {
          const realSMS = await RealSMSService.getRealSMSMessages(20);
          if (realSMS && realSMS.length > 0) {
            setScannedSMS(realSMS);
            setShowSMSList(true);
          }
        } else {
          // Dev Build hint when native not available (Expo Go)
          console.log('[Hint] Native SMS not available. Use: npx expo prebuild -p android && npx expo run:android');
          const sms = await SMSScanningService.scanRecentSMS();
          setScannedSMS(sms);
          if (sms.length > 0) setShowSMSList(true);
        }
      } catch (e) {
        console.log('Auto-scan failed, using fallback:', e?.message);
      }
      
      // Start entrance animations
      startEntranceAnimations();
    };
    
    init();
    
    // Cleanup on unmount
    return () => {
      RealSMSListener.stopListening();
    };
  }, []);

  const startEntranceAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const checkNetworkStatus = async () => {
    try {
      const ok = await fraudDetectionService.checkNetworkStatus();
      setIsOnline(ok);
      setIsOffline(!ok);
    } catch (error) {
      setIsOnline(false);
      setIsOffline(true);
    }
  };

  const loadFraudStats = async () => {
    try {
      const stats = await RealSMSService.getFraudStats();
      setFraudStats(stats);
    } catch (error) {
      console.error('Error loading fraud stats:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = await ThemeService.toggleTheme();
      setTheme(newTheme);
    } catch (error) {
      console.error('Error toggling theme:', error);
    }
  };

  const loadScannedSMS = async () => {
    try {
      const sms = await SMSScanningService.getScannedSMS();
      setScannedSMS(sms);
    } catch (error) {
      console.error('Error loading scanned SMS:', error);
    }
  };

  const handleVoiceInput = async () => {
    try {
      if (isListening) {
        // Stop listening
        const audioUri = await VoiceAssistantService.stopListening();
        setIsListening(false);
        
        if (audioUri) {
          const transcription = await VoiceAssistantService.processVoiceInput(audioUri);
          if (transcription) {
            setMessage(transcription);
            await VoiceAssistantService.respondToUser(transcription);
          }
        }
      } else {
        // Start listening
        const started = await VoiceAssistantService.startListening();
        if (started) {
          setIsListening(true);
          await VoiceAssistantService.speak(LanguageService.getVoiceText('listening'));
        }
      }
    } catch (error) {
      console.error('Error with voice input:', error);
      setIsListening(false);
      await VoiceAssistantService.speak(LanguageService.getVoiceText('error'));
    }
  };

  const handleScanSMS = async () => {
    try {
      setLoading(true);
      setIsLoading(true);
      
      // Try real SMS scanning first
      const realSMS = await RealSMSService.getRealSMSMessages(20);
      if (realSMS && realSMS.length > 0) {
        setScannedSMS(realSMS);
        setShowSMSList(true);
        
        // Auto-analyze all SMS for fraud
        const results = await RealSMSService.scanAllSMS();
        console.log('SMS analysis results:', results);
        
        // Update fraud stats
        await loadFraudStats();
        return;
      }
      
      // Fallback to mock SMS
      const sms = await SMSScanningService.scanRecentSMS();
      setScannedSMS(sms);
      setShowSMSList(true);
    } catch (error) {
      Alert.alert(
        LanguageService.getText('error'),
        'Failed to scan SMS. Please check permissions.',
        [{ text: LanguageService.getText('retry') }]
      );
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await handleScanSMS();
    } finally {
      setRefreshing(false);
    }
  };

  const analyzeAll = async () => {
    try {
      setLoading(true);
      const results = await RealSMSService.scanAllSMS();
      await loadFraudStats();
      Alert.alert('Scan Complete', `Analyzed ${results.length} messages.`);
    } catch (e) {
      Alert.alert('Error', 'Failed to analyze all messages.');
    } finally {
      setLoading(false);
    }
  };

  const handleSMSSelect = async (sms) => {
    setMessage(sms.body);
    setSender(sms.sender);
    setShowSMSList(false);
    
    // Auto-analyze the selected SMS
    await analyzeMessage(sms.body, sms.sender);
  };

  const analyzeMessage = async (msg = message, sndr = sender) => {
    const messageToAnalyze = msg || message;
    const senderToAnalyze = sndr || sender;
    
    if (!messageToAnalyze.trim()) {
      Alert.alert(
        LanguageService.getText('error'), 
        'Please enter a message to analyze'
      );
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const analysis = await fraudDetectionService.analyzeMessage(messageToAnalyze, senderToAnalyze || 'Unknown');
      setResult(analysis);
      
      // Save to history
      await saveToHistory(analysis);
      
      // Play voice alert
      playVoiceAlert(analysis);
      
    } catch (error) {
      console.error('Analysis error:', error);
      Alert.alert(
        LanguageService.getText('error'), 
        'Failed to analyze message. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = async (analysis) => {
    try {
      const historyItem = {
        id: Date.now().toString(),
        message,
        sender: sender || 'Unknown',
        prediction: analysis.prediction,
        confidence: analysis.confidence,
        reason: analysis.reason,
        timestamp: new Date().toISOString(),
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
      console.error('Error saving to history:', error);
    }
  };

  const playVoiceAlert = useCallback(async (analysis) => {
    try {
      const isFraud = analysis.prediction === 'spam';
      const message = isFraud 
        ? MultiLanguageService.getFraudAlertMessage()
        : MultiLanguageService.getSafeAlertMessage();
      
      await VoiceAssistantService.speak(message);
    } catch (error) {
      console.error('Voice alert error:', error);
    }
  }, []);

  const getResultColor = () => {
    if (!result) return '#333';
    return result.prediction === 'spam' ? '#e10600' : '#138808';
  };

  const getResultIcon = () => {
    if (!result) return null;
    return result.prediction === 'spam' ? '❌' : '✅';
  };

  const getResultText = () => {
    if (!result) return '';
    return result.prediction === 'spam' 
      ? MultiLanguageService.getFraudAlertMessage()
      : MultiLanguageService.getSafeAlertMessage();
  };

  const getResultTextHindi = () => {
    if (!result) return '';
    // Only show the Hindi secondary line when the selected language is Hindi
    if (LanguageService.getCurrentLanguage() !== 'hi') return '';
    return result.prediction === 'spam' 
      ? 'धोखाधड़ी का संदेश! सावधान रहें 🚨' 
      : 'सुरक्षित संदेश। कोई समस्या नहीं।';
  };

  const colors = ThemeService.getThemeColors();
  const accessibility = ThemeService.getAccessibilitySettings();
  const animations = ThemeService.getAnimations();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar 
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={colors.primary} 
      />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={colors.primaryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Animated.View
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Text style={[styles.headerTitle, { color: colors.textInverse }]}>
                🛡️ CyberRakshak
              </Text>
              <Text style={[styles.headerSubtitle, { color: colors.textInverse }]}>
                {LanguageService.getText('cyberSuraksha') || 'Cyber Suraksha Bharat ke liye'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.themeToggle, { backgroundColor: colors.glass }]}
              onPress={toggleTheme}
            >
              <Ionicons 
                name={theme === 'light' ? "moon" : "sunny"} 
                size={20} 
                color={colors.textInverse} 
              />
            </TouchableOpacity>
          </View>
          
          {/* Network Status */}
          <AnimatedCard
            variant="glass"
            style={styles.networkCard}
            colors={colors}
            delay={200}
          >
            <View style={styles.networkStatus}>
              <Ionicons 
                name={isOnline ? "wifi" : "wifi-outline"} 
                size={16} 
                color={isOnline ? colors.success : colors.error} 
              />
              <Text style={[styles.networkText, { color: colors.textInverse }]}>
                {isOnline ? 'Online Mode' : 'Offline Mode'}
              </Text>
            </View>
          </AnimatedCard>
        </Animated.View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Offline Indicator */}
        {isOffline && (
          <AnimatedCard
            variant="error"
            style={styles.offlineCard}
            colors={colors}
            delay={100}
          >
            <View style={styles.offlineIndicator}>
              <Ionicons name="wifi-outline" size={20} color={colors.textInverse} />
              <Text style={[styles.offlineText, { color: colors.textInverse }]}>
                {LanguageService.getText('offline') || 'You are offline'}
              </Text>
            </View>
          </AnimatedCard>
        )}

        {/* Fraud Stats */}
        {fraudStats.total > 0 && (
          <AnimatedCard
            style={styles.statsCard}
            colors={colors}
            delay={300}
            elevation={3}
          >
            <Text style={[styles.statsTitle, { color: colors.text }]}>
              {LanguageService.getText('fraudStats') || 'Fraud Statistics'}
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {fraudStats.total}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Total Scanned
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.error }]}>
                  {fraudStats.fraud}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Fraud Detected
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.success }]}>
                  {fraudStats.safe}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Safe Messages
                </Text>
              </View>
            </View>
          </AnimatedCard>
        )}

        {/* Quick Actions */}
        <Animated.View
          style={[
            styles.quickActionsContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <AnimatedButton
            title={isListening ? MultiLanguageService.getListeningPrompt() : MultiLanguageService.getUIText('speakToAnalyze')}
            icon={isListening ? "mic" : "mic-outline"}
            onPress={handleVoiceInput}
            variant="primary"
            size="large"
            gradient={true}
            loading={loading}
            disabled={loading}
            colors={colors}
            style={styles.quickActionButton}
          />

          <AnimatedButton
            title={MultiLanguageService.getUIText('scanSMS')}
            icon="scan-outline"
            onPress={handleScanSMS}
            variant="secondary"
            size="large"
            gradient={true}
            loading={isLoading}
            disabled={loading}
            colors={colors}
            style={styles.quickActionButton}
          />
        </Animated.View>

        {/* SMS List with missing-native banner */}
        {showSMSList && scannedSMS.length > 0 && (
          <AnimatedCard
            style={styles.smsListCard}
            colors={colors}
            delay={400}
            elevation={2}
          >
            {!RealSMSService.isNativeAvailable?.() && (
              <View style={[styles.offlineIndicator, { backgroundColor: colors.warning, borderRadius: 8, marginBottom: 12 }] }>
                <Ionicons name="information-circle" size={20} color={colors.textInverse} />
                <Text style={[styles.offlineText, { color: colors.textInverse, marginLeft: 8 }]}>
                  Native SMS not available in Expo Go. Use dev build for real scanning.
                </Text>
              </View>
            )}
            <View style={styles.smsListHeader}>
              <Text style={[styles.smsListTitle, { color: colors.text }]}>{t('home.recent')}</Text>
              <TouchableOpacity
                onPress={() => setShowSMSList(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary, marginBottom: 10 }]}
              onPress={analyzeAll}
            >
              <Ionicons name="shield-checkmark" size={20} color={colors.textInverse} />
              <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>{t('home.analyze')}</Text>
            </TouchableOpacity>
            {scannedSMS.slice(0, 20).map((sms, idx) => (
              <TouchableOpacity key={(sms.id || sms._id || `${sms.sender || 'unknown'}-${sms.timestamp || idx}`) + `-${idx}`} style={styles.smsItem} onPress={() => handleSMSSelect(sms)}>
                <View style={styles.smsHeader}>
                  <Text style={styles.smsSender}>{sms.sender || 'Unknown'}</Text>
                  <Text style={styles.smsTime}>{sms.timestamp ? new Date(sms.timestamp).toLocaleTimeString() : ''}</Text>
                </View>
                <Text style={styles.smsBody} numberOfLines={2}>{sms.body || ''}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.closeSMSList}
              onPress={() => setShowSMSList(false)}
            >
              <Text style={styles.closeSMSListText}>{t('home.close')}</Text>
            </TouchableOpacity>
          </AnimatedCard>
        )}

        {/* Input Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>{MultiLanguageService.getUIText('enterMessage')}</Text>
          <TextInput
            style={styles.messageInput}
            value={message}
            onChangeText={setMessage}
            placeholder={MultiLanguageService.getUIText('enterMessage')}
            placeholderTextColor="#666"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Sender Number (Optional)</Text>
          <TextInput
            style={styles.senderInput}
            value={sender}
            onChangeText={setSender}
            placeholder="e.g., +91-9876543210, VM-SBI"
            placeholderTextColor="#666"
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.analyzeButton, loading && styles.analyzeButtonDisabled]}
            onPress={analyzeMessage}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Ionicons name="shield-checkmark" size={24} color="#000" />
                <Text style={styles.analyzeButtonText}>{MultiLanguageService.getUIText('analyzeMessage')}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Result Section */}
        {result && (
          <View style={[styles.resultSection, { borderColor: getResultColor() }]}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultIcon}>{getResultIcon()}</Text>
              <View style={styles.resultTextContainer}>
                <Text style={[styles.resultText, { color: getResultColor() }]}>
                  {getResultText()}
                </Text>
                <Text style={[styles.resultTextHindi, { color: getResultColor() }]}>
                  {getResultTextHindi()}
                </Text>
              </View>
            </View>

            <View style={styles.resultDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Confidence:</Text>
                <Text style={[styles.detailValue, { color: getResultColor() }]}>
                  {(result.confidence * 100).toFixed(1)}%
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Sender:</Text>
                <Text style={styles.detailValue}>{result.sender}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Reason:</Text>
                <Text style={styles.detailValue}>{result.reason}</Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.reportButton]}
                onPress={() => navigation.navigate('Report', { 
                  message, 
                  sender: sender || 'Unknown',
                  prediction: result.prediction 
                })}
              >
                <Ionicons name="flag" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Report</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.historyButton]}
                onPress={() => navigation.navigate('History')}
              >
                <Ionicons name="time" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>History</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.9,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkCard: {
    marginTop: 10,
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  offlineCard: {
    marginBottom: 20,
  },
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  offlineText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  statsCard: {
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  quickActionsContainer: {
    marginBottom: 20,
  },
  quickActionButton: {
    marginBottom: 12,
  },
  smsListCard: {
    marginBottom: 20,
  },
  smsListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  smsListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  smsItemCard: {
    marginBottom: 8,
    padding: 12,
  },
  smsItem: {
    flex: 1,
  },
  smsItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  smsSender: {
    fontSize: 14,
    fontWeight: '600',
  },
  smsBody: {
    fontSize: 13,
    lineHeight: 18,
  },
  inputCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  inputContainer: {
    gap: 15,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  senderInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
  },
  analyzeButton: {
    marginTop: 10,
  },
  resultCard: {
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultIcon: {
    marginRight: 12,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  resultText: {
    fontSize: 16,
    marginBottom: 15,
    lineHeight: 22,
  },
  resultDetails: {
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  smsListContainer: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  smsListTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  smsItem: {
    backgroundColor: '#66BB6A',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  smsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  smsSender: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  smsTime: {
    color: '#E8F5E8',
    fontSize: 12,
  },
  smsBody: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  closeSMSList: {
    backgroundColor: '#FF6F00',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  closeSMSListText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  networkText: {
    color: '#FFFFFF',
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputSection: {
    backgroundColor: '#4CAF50',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  messageInput: {
    backgroundColor: '#66BB6A',
    color: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    fontSize: 18,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#81C784',
    textAlignVertical: 'top',
  },
  senderInput: {
    backgroundColor: '#66BB6A',
    color: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    fontSize: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#81C784',
  },
  analyzeButton: {
    backgroundColor: '#FF6F00',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 15,
    shadowColor: '#FF6F00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  analyzeButtonDisabled: {
    opacity: 0.6,
  },
  analyzeButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  resultSection: {
    backgroundColor: '#4CAF50',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  resultTextContainer: {
    flex: 1,
  },
  resultText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  resultTextHindi: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultDetails: {
    backgroundColor: '#2a3f64',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    color: '#ccc',
    fontSize: 14,
  },
  detailValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  reportButton: {
    backgroundColor: '#e10600',
  },
  historyButton: {
    backgroundColor: '#138808',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  quickActionButton: {
    alignItems: 'center',
    backgroundColor: '#1a2f54',
    padding: 20,
    borderRadius: 12,
    minWidth: width * 0.4,
  },
  quickActionText: {
    color: '#d4af37',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
});
