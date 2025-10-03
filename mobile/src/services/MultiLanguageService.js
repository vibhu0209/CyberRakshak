import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class MultiLanguageService {
  constructor() {
    this.supportedLanguages = [
      // Use LanguageService-style codes where possible
      'hi', 'en', 'punjabi', 'bhojpuri', 'haryanvi',
      'tamil', 'telugu', 'kannada', 'malayalam', 'bengali', 'gujarati'
    ];
    
    this.currentLanguage = 'hi'; // Default to Hindi
  }

  // Initialize from persisted storage and normalize legacy values
  async initializeFromStorage() {
    try {
      const stored = await AsyncStorage.getItem('selectedLanguage');
      if (stored) {
        const map = { hindi: 'hi', english: 'en' };
        const normalized = map[stored] || stored;
        this.setLanguage(normalized);
      }
    } catch (e) {
      // noop
    }
  }

  // Set the current language (accepts both 'hi'/'en' and 'hindi'/'english')
  setLanguage(language) {
    const map = {
      hindi: 'hi',
      english: 'en'
    };
    const normalized = map[language] || language;
    if (this.supportedLanguages.includes(normalized)) {
      this.currentLanguage = normalized;
    }
  }

  // Get fraud alert messages in different languages
  getFraudAlertMessage() {
    const messages = {
      hi: "⚠️ यह संदेश धोखाधड़ी हो सकता है। लिंक पर क्लिक न करें।",
      en: "⚠️ This message may be fraudulent. Do not click on the link.",
      punjabi: "⚠️ ਇਹ ਸੁਨੇਹਾ ਧੋਖਾਧੜੀ ਹੋ ਸਕਦਾ ਹੈ। ਲਿੰਕ 'ਤੇ ਕਲਿਕ ਨਾ ਕਰੋ।",
      bhojpuri: "⚠️ ई संदेश धोखाधड़ी हो सकत बा। लिंक पर क्लिक ना करीं।",
      haryanvi: "⚠️ यह संदेश धोखाधड़ी हो सकता है। लिंक पर क्लिक न करें।",
      tamil: "⚠️ இந்த செய்தி மோசடியாக இருக்கலாம். இணைப்பில் கிளிக் செய்ய வேண்டாம்।",
      telugu: "⚠️ ఈ సందేశం మోసం కావచ్చు. లింక్‌పై క్లిక్ చేయకండి।",
      kannada: "⚠️ ಈ ಸಂದೇಶ ವಂಚನೆಯಾಗಿರಬಹುದು. ಲಿಂಕ್‌ನಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ.",
      malayalam: "⚠️ ഈ സന്ദേശം വഞ്ചനയായിരിക്കാം. ലിങ്കിൽ ക്ലിക്ക് ചെയ്യരുത്."
    };
    
    return messages[this.currentLanguage] || messages.hi;
  }

  // Get safe message alerts in different languages
  getSafeAlertMessage() {
    const messages = {
      hi: "✅ यह संदेश सुरक्षित है। कोई समस्या नहीं है।",
      en: "✅ This message is safe. No problem.",
      punjabi: "✅ ਇਹ ਸੁਨੇਹਾ ਸੁਰੱਖਿਤ ਹੈ। ਕੋਈ ਸਮੱਸਿਆ ਨਹੀਂ।",
      bhojpuri: "✅ ई संदेश सुरक्षित बा। कोई समस्या नइखे।",
      haryanvi: "✅ यह संदेश सुरक्षित है। कोई समस्या नहीं है।",
      tamil: "✅ இந்த செய்தி பாதுகாப்பானது. எந்த பிரச்சனையும் இல்லை.",
      telugu: "✅ ఈ సందేశం సురక్షితం. ఎటువంటి సమస్య లేదు.",
      kannada: "✅ ಈ ಸಂದೇಶ ಸುರಕ್ಷಿತವಾಗಿದೆ. ಯಾವುದೇ ಸಮಸ್ಯೆ ಇಲ್ಲ.",
      malayalam: "✅ ഈ സന്ദേശം സുരക്ഷിതമാണ്. എന്തെങ്കിലും പ്രശ്നമില്ല."
    };
    
    return messages[this.currentLanguage] || messages.hi;
  }

  // Get listening prompt in different languages
  getListeningPrompt() {
    const messages = {
      hi: "सुन रहा हूं... बोलिए",
      en: "Listening... Please speak",
      punjabi: "ਸੁਣ ਰਿਹਾ ਹਾਂ... ਬੋਲੋ",
      bhojpuri: "सुन रहल बानी... बोलीं",
      haryanvi: "सुन रहा हूं... बोलिए",
      tamil: "கேட்டுக்கொண்டிருக்கிறேன்... பேசுங்கள்",
      telugu: "వింటున్నాను... మాట్లాడండి",
      kannada: "ಕೇಳುತ್ತಿದ್ದೇನೆ... ಮಾತನಾಡಿ",
      malayalam: "കേൾക്കുന്നു... സംസാരിക്കുക"
    };
    
    return messages[this.currentLanguage] || messages.hi;
  }

  // Get error messages in different languages
  getErrorMessage() {
    const messages = {
      hi: "त्रुटि हुई है। कृपया पुनः प्रयास करें।",
      en: "An error occurred. Please try again.",
      punjabi: "ਗਲਤੀ ਹੋਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      bhojpuri: "गलती हो गई बा। फिर से कोशिश करीं।",
      haryanvi: "त्रुटि हुई है। कृपया पुनः प्रयास करें।",
      tamil: "பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
      telugu: "లోపం సంభవించింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
      kannada: "ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      malayalam: "പിശക് സംഭവിച്ചു. ദയവായി വീണ്ടും ശ്രമിക്കുക."
    };
    
    return messages[this.currentLanguage] || messages.hi;
  }

  // Get UI text in different languages
  getUIText(key) {
    const texts = {
      analyzeMessage: {
        hi: "संदेश का विश्लेषण करें",
        en: "Analyze Message",
        punjabi: "ਸੁਨੇਹੇ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ",
        bhojpuri: "संदेश का विश्लेषण करीं",
        haryanvi: "संदेश का विश्लेषण करें",
        tamil: "செய்தியை பகுப்பாய்வு செய்யுங்கள்",
        telugu: "సందేశాన్ని విశ్లేషించండి",
        kannada: "ಸಂದೇಶವನ್ನು ವಿಶ್ಲೇಷಿಸಿ",
        malayalam: "സന്ദേശം വിശകലനം ചെയ്യുക",
        bengali: "বার্তা বিশ্লেষণ করুন",
        gujarati: "સંદેશાનું વિશ્લેષણ કરો"
      },
      enterMessage: {
        hi: "संदेश दर्ज करें",
        en: "Enter Message",
        punjabi: "ਸੁਨੇਹਾ ਦਰਜ ਕਰੋ",
        bhojpuri: "संदेश दर्ज करीं",
        haryanvi: "संदेश दर्ज करें",
        tamil: "செய்தியை உள்ளிடவும்",
        telugu: "సందేశాన్ని నమోదు చేయండి",
        kannada: "ಸಂದೇಶವನ್ನು ನಮೂದಿಸಿ",
        malayalam: "സന്ദേശം നൽകുക",
        bengali: "বার্তা লিখুন",
        gujarati: "સંદેશ દાખલ કરો"
      },
      scanSMS: {
        hi: "SMS स्कैन करें",
        en: "Scan SMS",
        punjabi: "SMS ਸਕੈਨ ਕਰੋ",
        bhojpuri: "SMS स्कैन करीं",
        haryanvi: "SMS स्कैन करें",
        tamil: "SMS ஸ்கேன் செய்யுங்கள்",
        telugu: "SMS స్కాన్ చేయండి",
        kannada: "SMS ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
        malayalam: "SMS സ്കാൻ ചെയ്യുക",
        bengali: "SMS স্ক্যান করুন",
        gujarati: "SMS સ્કેન કરો"
      },
      recentMessages: {
        hi: "हाल के संदेश",
        en: "Recent Messages",
        punjabi: "ਤਾਜ਼ਾ ਸੁਨੇਹੇ",
        bhojpuri: "हाल के संदेश",
        haryanvi: "हाल के संदेश",
        tamil: "சமீபத்திய செய்திகள்",
        telugu: "తాజా సందేశాలు",
        kannada: "ಇತ್ತೀಚಿನ ಸಂದೇಶಗಳು",
        malayalam: "സമീപകാല സന്ദേശങ്ങൾ",
        bengali: "সাম্প্রতিক বার্তা",
        gujarati: "તાજેતરના સંદેશાઓ"
      },
      senderOptional: {
        hi: "प्रेषक नंबर (वैकल्पिक)",
        en: "Sender Number (Optional)",
        punjabi: "ਭੇਜਣ ਵਾਲੇ ਦਾ ਨੰਬਰ (ਵਿਕਲਪਿਕ)",
        bhojpuri: "भेजइया नंबर (वैकल्पिक)",
        haryanvi: "भेजण वाले का नंबर (वैकल्पिक)",
        tamil: "அனுப்புநர் எண் (விருப்பம்)",
        telugu: "పంపినవారి సంఖ్య (ఐచ్చికం)",
        kannada: "ಕಳುಹಿಸುವವರ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)",
        malayalam: "അയച്ചവന്റെ നമ്പർ (ഐച്ഛികം)",
        bengali: "প্রেরকের নম্বর (ঐচ্ছিক)",
        gujarati: "મોકલનારનો નંબર (વૈકલ્પિક)"
      },
      close: {
        hi: "बंद करें",
        en: "Close",
        punjabi: "ਬੰਦ ਕਰੋ",
        bhojpuri: "बंद करीं",
        haryanvi: "बंद करो",
        tamil: "மூடு",
        telugu: "మూసి వేయండి",
        kannada: "ಮುಚ್ಚು",
        malayalam: "അടയ്ക്കുക",
        bengali: "বন্ধ করুন",
        gujarati: "બંધ કરો"
      },
      speakToAnalyze: {
        hi: "विश्लेषण के लिए बोलें",
        en: "Speak to Analyze",
        punjabi: "ਵਿਸ਼ਲੇਸ਼ਣ ਲਈ ਬੋਲੋ",
        bhojpuri: "विश्लेषण के लिए बोलीं",
        haryanvi: "विश्लेषण के लिए बोलें",
        tamil: "பகுப்பாய்வுக்காக பேசுங்கள்",
        telugu: "విశ్లేషణ కోసం మాట్లాడండి",
        kannada: "ವಿಶ್ಲೇಷಣೆಗಾಗಿ ಮಾತನಾಡಿ",
        malayalam: "വിശകലനത്തിനായി സംസാരിക്കുക"
      }
    };
    
    return texts[key]?.[this.currentLanguage] || texts[key]?.hi || key;
  }

  // Detect language from text
  detectLanguage(text) {
    // Simple language detection based on script
    if (/[\u0A80-\u0AFF]/.test(text)) return 'punjabi';
    if (/[\u0C80-\u0CFF]/.test(text)) return 'kannada';
    if (/[\u0D00-\u0D7F]/.test(text)) return 'malayalam';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'tamil';
    if (/[\u0C00-\u0C7F]/.test(text)) return 'telugu';
    if (/[\u0900-\u097F]/.test(text)) return 'hindi';
    
    // Default to English if no script detected
    return 'english';
  }

  // Get all supported languages
  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  // Get current language
  getCurrentLanguage() {
    return this.currentLanguage;
  }
}

export default new MultiLanguageService();

