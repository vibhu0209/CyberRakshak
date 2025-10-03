import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  ScrollView,
  Linking,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fraudDetectionService } from '../services/FraudDetectionService';
import ThemeService from '../services/ThemeService';
import LanguageService from '../services/LanguageService';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedButton from '../components/AnimatedButton';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    voiceAlerts: true,
    autoAnalyze: false,
    language: 'hi-IN', // Hindi by default
    syncReports: true,
    darkMode: true,
  });
  const [pendingReports, setPendingReports] = useState(0);
  const [theme, setTheme] = useState('light');
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadSettings();
    checkPendingReports();
    loadTheme();
    startEntranceAnimations();
  }, []);

  const loadTheme = async () => {
    try {
      const currentTheme = ThemeService.getCurrentTheme();
      setTheme(currentTheme);
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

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
    ]).start();
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('app_settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem('app_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const checkPendingReports = async () => {
    try {
      const reports = await AsyncStorage.getItem('pending_reports');
      const pendingCount = reports ? JSON.parse(reports).length : 0;
      setPendingReports(pendingCount);
    } catch (error) {
      console.error('Error checking pending reports:', error);
    }
  };

  const handleSettingChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  const syncPendingReports = async () => {
    try {
      const result = await fraudDetectionService.syncPendingReports();
      if (result.synced > 0) {
        Alert.alert(
          'Sync Complete',
          `Successfully synced ${result.synced} reports to server.`
        );
        checkPendingReports();
      } else {
        Alert.alert('Sync', 'No pending reports to sync.');
      }
    } catch (error) {
      Alert.alert('Sync Error', 'Failed to sync reports. Please try again.');
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will clear all analysis history and pending reports. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'analysis_history',
                'pending_reports',
                'app_settings',
              ]);
              setSettings({
                voiceAlerts: true,
                autoAnalyze: false,
                language: 'hi-IN',
                syncReports: true,
                darkMode: true,
              });
              setPendingReports(0);
              Alert.alert('Success', 'All data cleared successfully.');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data.');
            }
          },
        },
      ]
    );
  };

  const openPrivacyPolicy = () => navigation.navigate('PrivacyPolicy');
  const openTermsOfService = () => navigation.navigate('Terms');
  const contactSupport = () => navigation.navigate('ContactSupport');

  const renderSettingItem = (icon, title, subtitle, rightComponent) => (
    <View style={styles.settingItem}>
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color="#d4af37" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightComponent}
      </View>
    </View>
  );

  const colors = ThemeService.getThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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
          <Text style={[styles.headerTitle, { color: colors.textInverse }]}>
            ⚙️ Settings
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textInverse }]}>
            Customize your CyberRakshak experience
          </Text>
        </Animated.View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* App Info */}
        <AnimatedCard
          style={styles.appInfoCard}
          colors={colors}
          delay={100}
          elevation={3}
        >
          <View style={styles.appInfo}>
            <Ionicons name="shield-checkmark" size={48} color={colors.primary} />
            <Text style={[styles.appName, { color: colors.text }]}>CyberRakshak</Text>
            <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
            <Text style={[styles.appDescription, { color: colors.textSecondary }]}>
              Cyber Suraksha Bharat ke liye
            </Text>
          </View>
        </AnimatedCard>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          {renderSettingItem(
            'volume-high',
            'Voice Alerts',
            'Play Hindi voice alerts for fraud detection',
            <Switch
              value={settings.voiceAlerts}
              onValueChange={(value) => handleSettingChange('voiceAlerts', value)}
              trackColor={{ false: '#3a4f74', true: '#d4af37' }}
              thumbColor={settings.voiceAlerts ? '#fff' : '#ccc'}
            />
          )}

          {renderSettingItem(
            'language',
            'Language',
            'Voice alert language',
            <TouchableOpacity
              style={styles.languageButton}
              onPress={() => {
                const newLang = settings.language === 'hi-IN' ? 'en-US' : 'hi-IN';
                handleSettingChange('language', newLang);
              }}
            >
              <Text style={styles.languageText}>
                {settings.language === 'hi-IN' ? 'हिंदी' : 'English'}
              </Text>
            </TouchableOpacity>
          )}

          {renderSettingItem(
            'sync',
            'Auto Sync Reports',
            'Automatically sync reports when online',
            <Switch
              value={settings.syncReports}
              onValueChange={(value) => handleSettingChange('syncReports', value)}
              trackColor={{ false: '#3a4f74', true: '#d4af37' }}
              thumbColor={settings.syncReports ? '#fff' : '#ccc'}
            />
          )}
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          {renderSettingItem(
            'cloud-upload',
            'Sync Pending Reports',
            `${pendingReports} reports pending sync`,
            <TouchableOpacity
              style={[styles.syncButton, pendingReports === 0 && styles.syncButtonDisabled]}
              onPress={syncPendingReports}
              disabled={pendingReports === 0}
            >
              <Text style={[styles.syncButtonText, pendingReports === 0 && styles.syncButtonTextDisabled]}>
                Sync
              </Text>
            </TouchableOpacity>
          )}

          {renderSettingItem(
            'trash',
            'Clear All Data',
            'Clear history and pending reports',
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearAllData}
            >
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <TouchableOpacity onPress={() => navigation.navigate('HowItWorks')}>
            {renderSettingItem(
              'shield-checkmark',
              'How It Works',
              'Learn about fraud detection',
              <Ionicons name="chevron-forward" size={20} color="#666" />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={openPrivacyPolicy}>
            {renderSettingItem(
              'document-text',
              'Privacy Policy',
              'Read our privacy policy',
              <Ionicons name="chevron-forward" size={20} color="#666" />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={openTermsOfService}>
            {renderSettingItem(
              'document',
              'Terms of Service',
              'Read our terms of service',
              <Ionicons name="chevron-forward" size={20} color="#666" />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={contactSupport}>
            {renderSettingItem(
              'help-circle',
              'Contact Support',
              'Get help and support',
              <Ionicons name="chevron-forward" size={20} color="#666" />
            )}
          </TouchableOpacity>
        </View>

        {/* Credits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Credits</Text>
          <View style={styles.creditsContainer}>
            <Text style={styles.creditsText}>
              Developed by Creative Crew
            </Text>
            <Text style={styles.creditsSubtext}>
              Protecting rural India from digital fraud
            </Text>
            <Text style={styles.creditsSubtext}>
              © 2024 CyberRakshak. All rights reserved.
            </Text>
          </View>
        </View>
        
      </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1f44',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 15,
  },
  appInfo: {
    alignItems: 'center',
    backgroundColor: '#1a2f54',
    padding: 30,
    borderRadius: 12,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
    marginTop: 15,
  },
  appVersion: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 5,
  },
  appDescription: {
    fontSize: 16,
    color: '#fff',
    marginTop: 10,
    textAlign: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a2f54',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 15,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 2,
  },
  settingRight: {
    marginLeft: 15,
  },
  languageButton: {
    backgroundColor: '#2a3f64',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  languageText: {
    color: '#d4af37',
    fontSize: 14,
    fontWeight: '600',
  },
  syncButton: {
    backgroundColor: '#138808',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  syncButtonDisabled: {
    backgroundColor: '#3a4f74',
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  syncButtonTextDisabled: {
    color: '#666',
  },
  clearButton: {
    backgroundColor: '#e10600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  creditsContainer: {
    backgroundColor: '#1a2f54',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  creditsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#d4af37',
    marginBottom: 5,
  },
  creditsSubtext: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 3,
  },
});
