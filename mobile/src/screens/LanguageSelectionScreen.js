import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const LanguageSelectionScreen = () => {
  const navigation = useNavigation();
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const languages = [
    {
      id: 'hi',
      name: 'हिंदी',
      englishName: 'Hindi',
      flag: '🇮🇳',
      description: 'मातृभाषा में सुरक्षा',
      englishDescription: 'Safety in your mother tongue'
    },
    {
      id: 'en',
      name: 'English',
      englishName: 'English',
      flag: '🇺🇸',
      description: 'Easy to understand',
      englishDescription: 'Easy to understand'
    },
    {
      id: 'pa',
      name: 'ਪੰਜਾਬੀ',
      englishName: 'Punjabi',
      flag: '🇮🇳',
      description: 'ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸੁਰੱਖਿਆ',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'bhojpuri',
      name: 'भोजपुरी',
      englishName: 'Bhojpuri',
      flag: '🇮🇳',
      description: 'हमारी भाषा में सुरक्षा',
      englishDescription: 'Safety in our language'
    },
    {
      id: 'haryanvi',
      name: 'हरियाणवी',
      englishName: 'Haryanvi',
      flag: '🇮🇳',
      description: 'हमारी भाषा में सुरक्षा',
      englishDescription: 'Safety in our language'
    },
    {
      id: 'tamil',
      name: 'தமிழ்',
      englishName: 'Tamil',
      flag: '🇮🇳',
      description: 'உங்கள் மொழியில் பாதுகாப்பு',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'telugu',
      name: 'తెలుగు',
      englishName: 'Telugu',
      flag: '🇮🇳',
      description: 'మీ భాషలో భద్రత',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'kannada',
      name: 'ಕನ್ನಡ',
      englishName: 'Kannada',
      flag: '🇮🇳',
      description: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಸುರಕ್ಷತೆ',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'malayalam',
      name: 'മലയാളം',
      englishName: 'Malayalam',
      flag: '🇮🇳',
      description: 'നിങ്ങളുടെ ഭാഷയിൽ സുരക്ഷ',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'bengali',
      name: 'বাংলা',
      englishName: 'Bengali',
      flag: '🇮🇳',
      description: 'আপনার ভাষায় নিরাপত্তা',
      englishDescription: 'Safety in your language'
    },
    {
      id: 'gujarati',
      name: 'ગુજરાતી',
      englishName: 'Gujarati',
      flag: '🇮🇳',
      description: 'તમારી ભાષામાં સુરક્ષા',
      englishDescription: 'Safety in your language'
    }
  ];

  const handleLanguageSelect = async (language) => {
    setSelectedLanguage(language);
    try {
      await AsyncStorage.setItem('selectedLanguage', language.id);
      await AsyncStorage.setItem('appInitialized', 'true');
      
      // Navigate to main app
      navigation.replace('Home');
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.appName}>CyberRakshak</Text>
        <Text style={styles.tagline}>आपकी सुरक्षा, हमारी जिम्मेदारी</Text>
        <Text style={styles.taglineEnglish}>Your Safety, Our Responsibility</Text>
      </View>

      {/* Shield Icon */}
      <View style={styles.iconContainer}>
        <Text style={styles.shieldIcon}>🛡️</Text>
        <Text style={styles.welcomeText}>Welcome to CyberRakshak</Text>
        <Text style={styles.welcomeTextHindi}>साइबर रक्षक में आपका स्वागत है</Text>
      </View>

      {/* Language Selection */}
      <View style={styles.languageContainer}>
        <Text style={styles.selectLanguageText}>Select Your Language / अपनी भाषा चुनें</Text>
        
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.id}
            style={[
              styles.languageButton,
              selectedLanguage?.id === lang.id && styles.selectedLanguageButton
            ]}
            onPress={() => handleLanguageSelect(lang)}
            activeOpacity={0.8}
          >
            <Text style={styles.flagText}>{lang.flag}</Text>
            <View style={styles.languageInfo}>
              <Text style={styles.languageName}>{lang.name}</Text>
              <Text style={styles.languageDescription}>{lang.description}</Text>
            </View>
            {selectedLanguage?.id === lang.id && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Features Preview */}
      <View style={styles.featuresContainer}>
        <Text style={styles.featuresTitle}>What CyberRakshak Does:</Text>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>📱</Text>
          <Text style={styles.featureText}>Scans your SMS for fraud</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🔊</Text>
          <Text style={styles.featureText}>Voice alerts in your language</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🛡️</Text>
          <Text style={styles.featureText}>Protects from scams</Text>
        </View>
      </View>

      {/* Continue Button */}
      {selectedLanguage && (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => handleLanguageSelect(selectedLanguage)}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>
            Continue / जारी रखें
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2E7D32', // Trustworthy green
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#C8E6C9',
    textAlign: 'center',
    marginBottom: 4,
  },
  taglineEnglish: {
    fontSize: 14,
    color: '#A5D6A7',
    textAlign: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  shieldIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  welcomeTextHindi: {
    fontSize: 16,
    color: '#C8E6C9',
  },
  languageContainer: {
    marginBottom: 30,
  },
  selectLanguageText: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedLanguageButton: {
    backgroundColor: '#66BB6A',
    borderColor: '#FFFFFF',
  },
  flagText: {
    fontSize: 30,
    marginRight: 15,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  languageDescription: {
    fontSize: 14,
    color: '#E8F5E8',
  },
  checkmark: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  featuresContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 15,
    marginBottom: 30,
  },
  featuresTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#E8F5E8',
    flex: 1,
  },
  continueButton: {
    backgroundColor: '#FF6F00', // Trustworthy orange
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 30,
  },
  continueButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default LanguageSelectionScreen;
