import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setupI18n } from './src/i18n';
import LanguageSelector from './src/components/LanguageSelector';
import { VoiceProvider } from './src/voice/VoiceProvider';
import GlobalMicFAB from './src/components/GlobalMicFAB';
import LoadingScreen from './src/components/LoadingScreen';
import { Provider as PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';

// Import screens
import LanguageSelectionScreen from './src/screens/LanguageSelectionScreen';
import RegionalLanguageScreen from './src/screens/RegionalLanguageScreen';
import HomeScreen from './src/screens/HomeScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ReportScreen from './src/screens/ReportScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HowItWorks from './src/screens/HowItWorks';
import PrivacyPolicy from './src/screens/PrivacyPolicy';
import TermsScreen from './src/screens/TermsScreen';
import ContactSupport from './src/screens/ContactSupport';

const Stack = createStackNavigator();

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initialRoute, setInitialRoute] = useState('LanguageSelection');
  const [i18nReady, setI18nReady] = useState(false);

  useEffect(() => {
    const boot = async () => {
      await setupI18n();
      setI18nReady(true);
      await checkAppInitialization();
    };
    boot();
  }, []);

  const checkAppInitialization = async () => {
    try {
      // Prefer explicit language selection to gate onboarding
      const selectedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (selectedLanguage) {
        setInitialRoute('Home');
      } else {
        // Ensure onboarding always shows first if no language is set
        setInitialRoute('LanguageSelection');
      }
      setIsInitialized(true);
    } catch (error) {
      console.error('Error checking app initialization:', error);
      setIsInitialized(true);
    }
  };

  if (!isInitialized || !i18nReady) {
    return <LoadingScreen />;
  }

  return (
    <PaperProvider theme={DefaultTheme}>
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      <VoiceProvider>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2E7D32', // Trustworthy green
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerRight: () => (
            <LanguageSelector />
          ),
        }}
      >
        <Stack.Screen 
          name="LanguageSelection" 
          component={LanguageSelectionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="RegionalLanguage" 
          component={RegionalLanguageScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            title: '🛡️ CyberRakshak',
            headerTitle: '🛡️ CyberRakshak - Cyber Suraksha Bharat ke liye'
          }}
        />
        <Stack.Screen 
          name="AIAssistant" 
          component={AIAssistantScreen}
          options={{ 
            title: '🤖 AI Assistant',
            headerTitle: '🤖 AI Assistant - Your Cyber Security Helper'
          }}
        />
        <Stack.Screen 
          name="History" 
          component={HistoryScreen}
          options={{ title: '📋 Analysis History' }}
        />
        <Stack.Screen 
          name="Report" 
          component={ReportScreen}
          options={{ title: '📢 Report Fraud' }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{ title: '⚙️ Settings' }}
        />
        <Stack.Screen name="HowItWorks" component={HowItWorks} options={{ title: 'How It Works' }} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={{ title: 'Privacy Policy' }} />
        <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Terms of Service' }} />
        <Stack.Screen name="ContactSupport" component={ContactSupport} options={{ title: 'Contact Support' }} />
      </Stack.Navigator>
      <GlobalMicFAB />
      </VoiceProvider>
    </NavigationContainer>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2E7D32', // Trustworthy green
  },
});
