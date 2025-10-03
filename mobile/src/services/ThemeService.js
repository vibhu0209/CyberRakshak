import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

class ThemeService {
  constructor() {
    this.currentTheme = 'light';
    this.isSystemTheme = false;
    this.initializeTheme();
  }

  async initializeTheme() {
    try {
      const savedTheme = await AsyncStorage.getItem('app_theme');
      const systemTheme = await AsyncStorage.getItem('system_theme');
      
      if (savedTheme) {
        this.currentTheme = savedTheme;
      }
      
      if (systemTheme === 'true') {
        this.isSystemTheme = true;
        // In a real app, you'd detect system theme here
        this.currentTheme = 'light'; // Default for now
      }
    } catch (error) {
      console.error('Error initializing theme:', error);
    }
  }

  // Get current theme
  getCurrentTheme() {
    return this.currentTheme;
  }

  // Set theme
  async setTheme(theme) {
    try {
      this.currentTheme = theme;
      await AsyncStorage.setItem('app_theme', theme);
    } catch (error) {
      console.error('Error setting theme:', error);
    }
  }

  // Toggle between light and dark theme
  async toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    await this.setTheme(newTheme);
    return newTheme;
  }

  // Get theme colors
  getThemeColors() {
    const themes = {
      light: {
        // Police/authority theme: deep navy + saffron accents + white cards
        primary: '#0B1F3A',
        primaryLight: '#12345A',
        primaryDark: '#07152A',
        primaryGradient: ['#0B1F3A', '#12345A'],
        
        secondary: '#FF8F00',
        secondaryLight: '#FFB74D',
        secondaryDark: '#E65100',
        secondaryGradient: ['#FF8F00', '#FFB74D'],
        
        background: '#0A1630',
        surface: '#0F1D3A',
        card: '#14264D',
        cardElevated: '#1B2F5B',
        
        text: '#E6EDF7',
        textSecondary: '#AABBD3',
        textDisabled: '#6C7A93',
        textInverse: '#FFFFFF',
        
        success: '#2ECC71',
        successGradient: ['#2ECC71', '#58D68D'],
        warning: '#F59E0B',
        warningGradient: ['#F59E0B', '#FBBF24'],
        error: '#E10600',
        errorGradient: ['#E10600', '#FF5C4D'],
        info: '#3B82F6',
        infoGradient: ['#3B82F6', '#60A5FA'],
        
        border: '#1E345F',
        borderLight: '#243E72',
        borderDark: '#33558A',
        
        shadow: 'rgba(0, 0, 0, 0.35)',
        shadowMedium: 'rgba(0, 0, 0, 0.45)',
        shadowDark: 'rgba(0, 0, 0, 0.6)',
        shadowColored: 'rgba(11, 31, 58, 0.35)',
        
        glass: 'rgba(255, 255, 255, 0.08)',
        glassDark: 'rgba(0, 0, 0, 0.4)',
      },
      
      dark: {
        primary: '#0A1931',
        primaryLight: '#102A4C',
        primaryDark: '#061222',
        primaryGradient: ['#0A1931', '#102A4C'],
        
        secondary: '#FF8F00',
        secondaryLight: '#FFB74D',
        secondaryDark: '#E65100',
        secondaryGradient: ['#FF8F00', '#FFB74D'],
        
        background: '#050A18',
        surface: '#0B142B',
        card: '#0F1B36',
        cardElevated: '#122042',
        
        text: '#E6EDF7',
        textSecondary: '#AABBD3',
        textDisabled: '#6C7A93',
        textInverse: '#000000',
        
        success: '#22C55E',
        successGradient: ['#22C55E', '#4ADE80'],
        warning: '#F59E0B',
        warningGradient: ['#F59E0B', '#FBBF24'],
        error: '#E10600',
        errorGradient: ['#E10600', '#FF5C4D'],
        info: '#3B82F6',
        infoGradient: ['#3B82F6', '#60A5FA'],
        
        border: '#1E2C4D',
        borderLight: '#203459',
        borderDark: '#2B4677',
        
        shadow: 'rgba(0, 0, 0, 0.6)',
        shadowMedium: 'rgba(0, 0, 0, 0.7)',
        shadowDark: 'rgba(0, 0, 0, 0.8)',
        shadowColored: 'rgba(10, 25, 49, 0.5)',
        
        glass: 'rgba(255, 255, 255, 0.06)',
        glassDark: 'rgba(0, 0, 0, 0.5)',
      }
    };

    return themes[this.currentTheme] || themes.light;
  }

  // Get accessibility settings
  getAccessibilitySettings() {
    return {
      // Font sizes
      fontSize: {
        xs: 12,
        sm: 14,
        md: 16,
        lg: 18,
        xl: 20,
        xxl: 24,
        xxxl: 32,
      },
      
      // Font weights
      fontWeight: {
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },
      
      // Spacing
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
        xxxl: 64,
      },
      
      // Border radius
      borderRadius: {
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
        xxl: 24,
        full: 9999,
      },
      
      // Button sizes
      buttonHeight: {
        sm: 36,
        md: 48,
        lg: 56,
        xl: 64,
      },
      
      // Icon sizes
      iconSize: {
        sm: 16,
        md: 24,
        lg: 32,
        xl: 48,
        xxl: 64,
      }
    };
  }

  // Get animation configurations
  getAnimations() {
    return {
      // Timing
      timing: {
        fast: 200,
        normal: 300,
        slow: 500,
        verySlow: 800,
      },
      
      // Easing
      easing: {
        linear: 'linear',
        easeIn: 'ease-in',
        easeOut: 'ease-out',
        easeInOut: 'ease-in-out',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      
      // Scale animations
      scale: {
        small: 0.95,
        normal: 1,
        large: 1.05,
      },
      
      // Opacity animations
      opacity: {
        hidden: 0,
        visible: 1,
        disabled: 0.5,
      }
    };
  }

  // Get responsive dimensions
  getResponsiveDimensions() {
    return {
      screenWidth: width,
      screenHeight: height,
      
      // Breakpoints
      breakpoints: {
        xs: 0,
        sm: 576,
        md: 768,
        lg: 992,
        xl: 1200,
      },
      
      // Responsive values
      isSmallScreen: width < 576,
      isMediumScreen: width >= 576 && width < 768,
      isLargeScreen: width >= 768,
      
      // Safe areas
      safeAreaTop: 44, // iPhone status bar height
      safeAreaBottom: 34, // iPhone home indicator height
    };
  }

  // Get loading states configuration
  getLoadingStates() {
    return {
      // Loading indicators
      indicators: {
        spinner: 'spinner',
        dots: 'dots',
        pulse: 'pulse',
        wave: 'wave',
      },
      
      // Loading colors
      colors: {
        primary: this.getThemeColors().primary,
        secondary: this.getThemeColors().secondary,
        white: '#FFFFFF',
        black: '#000000',
      },
      
      // Loading sizes
      sizes: {
        small: 20,
        medium: 32,
        large: 48,
        xlarge: 64,
      }
    };
  }

  // Get offline mode configuration
  getOfflineConfig() {
    return {
      // Offline indicator
      indicator: {
        height: 40,
        backgroundColor: this.getThemeColors().warning,
        textColor: this.getThemeColors().text,
        fontSize: 14,
        fontWeight: '600',
      },
      
      // Offline message
      message: {
        en: 'You are offline. Some features may not work.',
        hi: 'आप ऑफलाइन हैं। कुछ सुविधाएं काम नहीं कर सकतीं।',
      },
      
      // Retry button
      retryButton: {
        backgroundColor: this.getThemeColors().primary,
        textColor: this.getThemeColors().text,
        fontSize: 12,
        fontWeight: '600',
      }
    };
  }

  // Get fraud alert configuration
  getFraudAlertConfig() {
    const colors = this.getThemeColors();
    
    return {
      // Fraud alert colors
      fraud: {
        backgroundColor: colors.error,
        textColor: colors.text,
        borderColor: colors.error,
        iconColor: colors.text,
      },
      
      // Safe alert colors
      safe: {
        backgroundColor: colors.success,
        textColor: colors.text,
        borderColor: colors.success,
        iconColor: colors.text,
      },
      
      // Animation for fraud alerts
      animation: {
        type: 'pulse',
        duration: 1000,
        repeat: 3,
      }
    };
  }

  // Get accessibility features
  getAccessibilityFeatures() {
    return {
      // High contrast mode
      highContrast: false,
      
      // Large text mode
      largeText: false,
      
      // Screen reader support
      screenReader: true,
      
      // Voice over support
      voiceOver: true,
      
      // Reduced motion
      reducedMotion: false,
      
      // Color blind support
      colorBlindSupport: true,
    };
  }

  // Update accessibility settings
  async updateAccessibilitySettings(settings) {
    try {
      await AsyncStorage.setItem('accessibility_settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Error updating accessibility settings:', error);
    }
  }

  // Get accessibility settings
  async getAccessibilitySettings() {
    try {
      const settings = await AsyncStorage.getItem('accessibility_settings');
      return settings ? JSON.parse(settings) : this.getAccessibilityFeatures();
    } catch (error) {
      console.error('Error getting accessibility settings:', error);
      return this.getAccessibilityFeatures();
    }
  }
}

export default new ThemeService();
