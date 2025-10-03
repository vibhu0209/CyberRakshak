import AsyncStorage from '@react-native-async-storage/async-storage';

class LanguageService {
  constructor() {
    this.currentLanguage = 'hi'; // Default to Hindi
    this.initializeLanguage();
  }

  async initializeLanguage() {
    try {
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (savedLanguage) {
        this.currentLanguage = savedLanguage;
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  }

  async setLanguage(language) {
    try {
      await AsyncStorage.setItem('selectedLanguage', language);
      this.currentLanguage = language;
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }

  getCurrentLanguage() {
    return this.currentLanguage;
  }

  getText(key) {
    const texts = {
      // App tagline / subtitle
      tagline: { hi: 'साइबर सुरक्षा भारत के लिए', en: 'Cyber Safety for India' },
      // Navigation
      home: { hi: 'होम', en: 'Home' },
      history: { hi: 'इतिहास', en: 'History' },
      report: { hi: 'रिपोर्ट', en: 'Report' },
      settings: { hi: 'सेटिंग्स', en: 'Settings' },
      
      // Home Screen
      analyzeMessage: { hi: 'संदेश जांचें', en: 'Analyze Message' },
      enterMessage: { hi: 'यहाँ संदेश लिखें...', en: 'Enter message here...' },
      safeMessage: { hi: 'सुरक्षित संदेश', en: 'Safe Message' },
      fraudMessage: { hi: 'धोखाधड़ी का संदेश', en: 'Fraud Message' },
      confidence: { hi: 'विश्वास', en: 'Confidence' },
      reason: { hi: 'कारण', en: 'Reason' },
      cyberSuraksha: { hi: 'साइबर सुरक्षा भारत के लिए', en: 'Cyber Safety for India' },
      
      // Voice Assistant
      voiceAssistant: { hi: 'आवाज सहायक', en: 'Voice Assistant' },
      speakToAnalyze: { hi: 'बोलकर जांचें', en: 'Speak to Analyze' },
      listening: { hi: 'सुन रहा हूँ...', en: 'Listening...' },
      speakNow: { hi: 'अब बोलें', en: 'Speak Now' },
      
      // SMS Scanning
      scanSMS: { hi: 'SMS स्कैन करें', en: 'Scan SMS' },
      recentMessages: { hi: 'हाल के संदेश', en: 'Recent Messages' },
      scanAllMessages: { hi: 'सभी संदेश स्कैन करें', en: 'Scan All Messages' },
      
      // History Screen
      noHistory: { hi: 'कोई इतिहास नहीं', en: 'No History' },
      filterBy: { hi: 'फिल्टर करें', en: 'Filter By' },
      all: { hi: 'सभी', en: 'All' },
      fraud: { hi: 'धोखाधड़ी', en: 'Fraud' },
      safe: { hi: 'सुरक्षित', en: 'Safe' },
      
      // Report Screen
      reportMessage: { hi: 'संदेश रिपोर्ट करें', en: 'Report Message' },
      isThisFraud: { hi: 'क्या यह धोखाधड़ी है?', en: 'Is this fraud?' },
      yes: { hi: 'हाँ', en: 'Yes' },
      no: { hi: 'नहीं', en: 'No' },
      thankYou: { hi: 'धन्यवाद', en: 'Thank You' },
      
      // Settings Screen
      language: { hi: 'भाषा', en: 'Language' },
      voiceSettings: { hi: 'आवाज सेटिंग्स', en: 'Voice Settings' },
      notifications: { hi: 'सूचनाएं', en: 'Notifications' },
      about: { hi: 'के बारे में', en: 'About' },
      help: { hi: 'मदद', en: 'Help' },
      
      // Common
      loading: { hi: 'लोड हो रहा है...', en: 'Loading...' },
      error: { hi: 'त्रुटि', en: 'Error' },
      retry: { hi: 'पुनः प्रयास', en: 'Retry' },
      share: { hi: 'साझा करें', en: 'Share' },
      copy: { hi: 'कॉपी', en: 'Copy' },
      
      // Voice Alerts
      voiceSafe: { hi: 'यह संदेश सुरक्षित है', en: 'This message is safe' },
      voiceFraud: { hi: 'सावधान! यह संदेश धोखाधड़ी हो सकता है', en: 'Warning! This message might be fraud' },
      voiceListening: { hi: 'मैं सुन रहा हूँ, कृपया बोलें', en: 'I am listening, please speak' },
      voiceError: { hi: 'मुझे समझ नहीं आया, कृपया दोबारा बोलें', en: 'I did not understand, please speak again' },
    };

    return texts[key]?.[this.currentLanguage] || texts[key]?.en || key;
  }

  // Voice synthesis in selected language with regional support
  getVoiceLanguage() {
    const voiceMap = {
      'hi': 'hi-IN', // Hindi India
      'en': 'en-IN', // English India
      'bhojpuri': 'hi-IN', // Bhojpuri (uses Hindi voice)
      'punjabi': 'pa-IN', // Punjabi
      'bengali': 'bn-IN', // Bengali
      'gujarati': 'gu-IN', // Gujarati
      'tamil': 'ta-IN', // Tamil
      'telugu': 'te-IN', // Telugu
      'kannada': 'kn-IN', // Kannada
      'malayalam': 'ml-IN', // Malayalam
    };
    
    return voiceMap[this.currentLanguage] || 'hi-IN';
  }

  // Get voice text for alerts with regional dialect support
  getVoiceText(type) {
    const voiceTexts = {
      safe: {
        hi: 'यह संदेश सुरक्षित है। आप इसे पढ़ सकते हैं।',
        en: 'This message is safe. You can read it.',
        bhojpuri: 'ई संदेश सुरक्षित बा। आप पढ़ सकत बानी।',
        punjabi: 'ਇਹ ਸੁਨੇਹਾ ਸੁਰੱਖਿਅਤ ਹੈ। ਤੁਸੀਂ ਇਸਨੂੰ ਪੜ੍ਹ ਸਕਦੇ ਹੋ।',
        bengali: 'এই বার্তাটি নিরাপদ। আপনি এটি পড়তে পারেন।',
        gujarati: 'આ સંદેશ સુરક્ષિત છે। તમે તે વાંચી શકો છો।',
        tamil: 'இந்த செய்தி பாதுகாப்பானது. நீங்கள் அதை படிக்கலாம்.',
        telugu: 'ఈ సందేశం సురక్షితం. మీరు దాన్ని చదవవచ్చు.',
        kannada: 'ಈ ಸಂದೇಶ ಸುರಕ್ಷಿತವಾಗಿದೆ. ನೀವು ಅದನ್ನು ಓದಬಹುದು.',
        malayalam: 'ഈ സന്ദേശം സുരക്ഷിതമാണ്. നിങ്ങൾക്ക് അത് വായിക്കാം.'
      },
      fraud: {
        hi: 'सावधान! यह संदेश धोखाधड़ी हो सकता है। कृपया इसमें दिए गए लिंक पर क्लिक न करें।',
        en: 'Warning! This message might be fraud. Please do not click any links in it.',
        bhojpuri: 'सावधान! ई संदेश धोखाधड़ी हो सकत बा। लिंक पर क्लिक न करीं।',
        punjabi: 'ਸਾਵਧਾਨ! ਇਹ ਸੁਨੇਹਾ ਧੋਖਾਧੜੀ ਹੋ ਸਕਦਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਲਿੰਕ ਤੇ ਕਲਿਕ ਨਾ ਕਰੋ।',
        bengali: 'সাবধান! এই বার্তা প্রতারণা হতে পারে। দয়া করে লিঙ্কে ক্লিক করবেন না।',
        gujarati: 'સાવધાન! આ સંદેશ ધોકાધડી હોઈ શકે છે। કૃપા કરીને લિંક પર ક્લિક ન કરો।',
        tamil: 'எச்சரிக்கை! இந்த செய்தி மோசடியாக இருக்கலாம். தயவுசெய்து இணைப்பில் கிளிக் செய்ய வேண்டாம்.',
        telugu: 'జాగ్రత్త! ఈ సందేశం మోసం కావచ్చు. దయచేసి లింక్‌పై క్లిక్ చేయవద్దు.',
        kannada: 'ಎಚ್ಚರಿಕೆ! ಈ ಸಂದೇಶ ವಂಚನೆಯಾಗಿರಬಹುದು. ದಯವಿಟ್ಟು ಲಿಂಕ್‌ಗೆ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ.',
        malayalam: 'ശ്രദ്ധ! ഈ സന്ദേശം വഞ്ചനയാകാം. ദയവായി ലിങ്കിൽ ക്ലിക്ക് ചെയ്യരുത്.'
      },
      listening: {
        hi: 'मैं सुन रहा हूँ। कृपया अपना संदेश बोलें।',
        en: 'I am listening. Please speak your message.',
        bhojpuri: 'हम सुनत बानी। अपना संदेश बोलीं।',
        punjabi: 'ਮੈਂ ਸੁਣ ਰਿਹਾ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਸੁਨੇਹਾ ਬੋਲੋ।',
        bengali: 'আমি শুনছি। দয়া করে আপনার বার্তা বলুন।',
        gujarati: 'હું સાંભળી રહ્યો છું। કૃપા કરીને તમારો સંદેશ બોલો।',
        tamil: 'நான் கேட்டுக்கொண்டிருக்கிறேன். தயவுசெய்து உங்கள் செய்தியை சொல்லுங்கள்.',
        telugu: 'నేను వింటున్నాను. దయచేసి మీ సందేశాన్ని చెప్పండి.',
        kannada: 'ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಹೇಳಿ.',
        malayalam: 'ഞാൻ കേൾക്കുന്നു. ദയവായി നിങ്ങളുടെ സന്ദേശം പറയുക.'
      },
      error: {
        hi: 'मुझे समझ नहीं आया। कृपया दोबारा बोलें।',
        en: 'I did not understand. Please speak again.',
        bhojpuri: 'हमारे समझ नहीं आइल। दोबारा बोलीं।',
        punjabi: 'ਮੈਨੂੰ ਸਮਝ ਨਹੀਂ ਆਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।',
        bengali: 'আমি বুঝতে পারিনি। দয়া করে আবার বলুন।',
        gujarati: 'મને સમજાયું નથી। કૃપા કરીને ફરીથી બોલો।',
        tamil: 'எனக்கு புரியவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள்.',
        telugu: 'నాకు అర్థం కాలేదు. దయచేసి మళ్లీ చెప్పండి.',
        kannada: 'ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
        malayalam: 'എനിക്ക് മനസ്സിലായില്ല. ദയവായി വീണ്ടും പറയുക.'
      }
    };

    return voiceTexts[type]?.[this.currentLanguage] || voiceTexts[type]?.hi || voiceTexts[type]?.en || '';
  }
}

export default new LanguageService();
