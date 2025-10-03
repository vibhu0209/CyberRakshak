import AsyncStorage from '@react-native-async-storage/async-storage';
import LanguageService from './LanguageService';
import MultiLanguageService from './MultiLanguageService';

class AIAssistantService {
  constructor() {
    this.knowledgeBase = this.initializeKnowledgeBase();
    this.conversationHistory = [];
  }

  // Initialize comprehensive knowledge base for fraud detection and cyber security
  initializeKnowledgeBase() {
    return {
      fraudPatterns: {
        phishing: [
          'urgent payment required',
          'click here to verify',
          'account will be blocked',
          'immediate action needed',
          'suspended account',
          'verify your identity',
          'update your information',
          'claim your prize',
          'congratulations you won',
          'free money offer'
        ],
        smishing: [
          'bank verification',
          'otp verification',
          'card blocked',
          'suspicious activity',
          'login attempt',
          'password reset',
          'account locked',
          'transaction failed',
          'payment pending',
          'refund available'
        ],
        vishing: [
          'call this number',
          'urgent callback',
          'customer service',
          'technical support',
          'account manager',
          'fraud department',
          'security team',
          'verification call',
          'compliance check',
          'account review'
        ]
      },
      securityTips: [
        'Never share OTP with anyone',
        'Banks never ask for passwords via SMS',
        'Verify sender before clicking links',
        'Use strong, unique passwords',
        'Enable 2FA on all accounts',
        'Keep software updated',
        'Be cautious of unsolicited calls',
        'Check URLs before clicking',
        'Report suspicious messages',
        'Use official apps only'
      ],
      commonScams: [
        'Fake lottery winnings',
        'Fake job offers',
        'Fake loan approvals',
        'Fake bank alerts',
        'Fake government schemes',
        'Fake investment opportunities',
        'Fake charity requests',
        'Fake tech support',
        'Fake romance scams',
        'Fake cryptocurrency offers'
      ],
      emergencyContacts: {
        cyber_crime: '1930',
        police: '100',
        women_helpline: '181',
        child_helpline: '1098'
      }
    };
  }

  // Main method to get AI response
  async getResponse(userInput) {
    try {
      const input = userInput.toLowerCase().trim();
      
      // Add to conversation history
      this.conversationHistory.push({
        user: userInput,
        timestamp: new Date(),
        type: 'user'
      });

      // Analyze input and generate response
      const response = await this.analyzeAndRespond(input);
      
      // Add response to history
      this.conversationHistory.push({
        ai: response,
        timestamp: new Date(),
        type: 'ai'
      });

      // Save conversation history
      await this.saveConversationHistory();

      return response;
    } catch (error) {
      console.error('AI Assistant error:', error);
      return this.getFallbackResponse();
    }
  }

  // Analyze user input and generate appropriate response
  async analyzeAndRespond(input) {
    const currentLanguage = LanguageService.getCurrentLanguage();
    
    // Check for fraud analysis request
    if (this.isFraudAnalysisRequest(input)) {
      return await this.analyzeFraudMessage(input);
    }

    // Check for security tips request
    if (this.isSecurityTipsRequest(input)) {
      return this.getSecurityTips(currentLanguage);
    }

    // Check for scam information request
    if (this.isScamInfoRequest(input)) {
      return this.getScamInformation(input, currentLanguage);
    }

    // Check for emergency help request
    if (this.isEmergencyRequest(input)) {
      return this.getEmergencyHelp(currentLanguage);
    }

    // Check for general help request
    if (this.isHelpRequest(input)) {
      return this.getGeneralHelp(currentLanguage);
    }

    // Default response for other queries
    return this.getDefaultResponse(input, currentLanguage);
  }

  // Check if user wants to analyze a message for fraud
  isFraudAnalysisRequest(input) {
    const fraudKeywords = ['analyze', 'check', 'suspicious', 'fraud', 'scam', 'message', 'sms'];
    return fraudKeywords.some(keyword => input.includes(keyword));
  }

  // Analyze a message for potential fraud
  async analyzeFraudMessage(input) {
    const fraudIndicators = [];
    const riskLevel = this.calculateRiskLevel(input);
    
    // Check against known fraud patterns
    for (const [category, patterns] of Object.entries(this.knowledgeBase.fraudPatterns)) {
      for (const pattern of patterns) {
        if (input.includes(pattern.toLowerCase())) {
          fraudIndicators.push({
            category,
            pattern,
            severity: this.getSeverityLevel(pattern)
          });
        }
      }
      }
    }

    // Check for suspicious URLs
    const urlPattern = /https?:\/\/[^\s]+/g;
    const urls = input.match(urlPattern);
    if (urls) {
      for (const url of urls) {
        if (this.isSuspiciousUrl(url)) {
          fraudIndicators.push({
            category: 'suspicious_url',
            pattern: url,
            severity: 'high'
          });
        }
      }
    }

    // Check for urgency indicators
    const urgencyWords = ['urgent', 'immediate', 'asap', 'now', 'quickly', 'hurry'];
    const hasUrgency = urgencyWords.some(word => input.includes(word));
    if (hasUrgency) {
      fraudIndicators.push({
        category: 'urgency',
        pattern: 'Urgent language detected',
        severity: 'medium'
      });
    }

    // Generate response based on analysis
    if (fraudIndicators.length > 0) {
      return this.generateFraudAlert(fraudIndicators, riskLevel);
    } else {
      return this.generateSafeMessageResponse();
    }
  }

  // Calculate risk level based on input
  calculateRiskLevel(input) {
    let riskScore = 0;
    
    // High-risk indicators
    const highRiskPatterns = ['password', 'otp', 'pin', 'account', 'bank', 'payment'];
    highRiskPatterns.forEach(pattern => {
      if (input.includes(pattern)) riskScore += 3;
    });

    // Medium-risk indicators
    const mediumRiskPatterns = ['verify', 'confirm', 'update', 'click', 'link'];
    mediumRiskPatterns.forEach(pattern => {
      if (input.includes(pattern)) riskScore += 2;
    });

    // Low-risk indicators
    const lowRiskPatterns = ['offer', 'free', 'win', 'congratulations'];
    lowRiskPatterns.forEach(pattern => {
      if (input.includes(pattern)) riskScore += 1;
    });

    if (riskScore >= 6) return 'high';
    if (riskScore >= 3) return 'medium';
    return 'low';
  }

  // Get severity level for a pattern
  getSeverityLevel(pattern) {
    const highSeverity = ['password', 'otp', 'pin', 'account', 'bank'];
    const mediumSeverity = ['verify', 'confirm', 'update', 'click'];
    
    if (highSeverity.some(word => pattern.includes(word))) return 'high';
    if (mediumSeverity.some(word => pattern.includes(word))) return 'medium';
    return 'low';
  }

  // Check if URL is suspicious
  isSuspiciousUrl(url) {
    const suspiciousDomains = [
      'bit.ly', 'tinyurl.com', 'short.ly', 't.co',
      'goo.gl', 'ow.ly', 'is.gd', 'v.gd'
    ];
    
    const suspiciousPatterns = [
      'bank-verify', 'account-update', 'payment-confirm',
      'otp-verify', 'password-reset', 'login-verify'
    ];

    return suspiciousDomains.some(domain => url.includes(domain)) ||
           suspiciousPatterns.some(pattern => url.includes(pattern));
  }

  // Generate fraud alert response
  generateFraudAlert(indicators, riskLevel) {
    const currentLanguage = LanguageService.getCurrentLanguage();
    
    let response = '';
    
    if (currentLanguage === 'hi') {
      response = '🚨 धोखाधड़ी का खतरा! 🚨\n\n';
      response += 'यह संदेश संदिग्ध लग रहा है। कृपया:\n';
      response += '• किसी भी लिंक पर क्लिक न करें\n';
      response += '• अपनी व्यक्तिगत जानकारी साझा न करें\n';
      response += '• बैंक से सीधे संपर्क करें\n';
      response += '• इस संदेश को रिपोर्ट करें\n\n';
      response += 'सुरक्षा के लिए: 1930 पर कॉल करें';
    } else {
      response = '🚨 FRAUD ALERT! 🚨\n\n';
      response += 'This message appears suspicious. Please:\n';
      response += '• Do NOT click any links\n';
      response += '• Do NOT share personal information\n';
      response += '• Contact your bank directly\n';
      response += '• Report this message\n\n';
      response += 'For help: Call 1930';
    }

    return response;
  }

  // Generate safe message response
  generateSafeMessageResponse() {
    const currentLanguage = LanguageService.getCurrentLanguage();
    
    if (currentLanguage === 'hi') {
      return '✅ यह संदेश सुरक्षित लगता है।\n\nहालांकि, हमेशा सतर्क रहें और:\n• सिर्फ विश्वसनीय स्रोतों पर भरोसा करें\n• संदिग्ध लिंक से बचें\n• व्यक्तिगत जानकारी साझा करने से पहले सोचें';
    } else {
      return '✅ This message appears safe.\n\nHowever, always stay vigilant and:\n• Trust only verified sources\n• Avoid suspicious links\n• Think before sharing personal information';
    }
  }

  // Check if user wants security tips
  isSecurityTipsRequest(input) {
    const tipKeywords = ['tips', 'advice', 'security', 'protect', 'safe', 'prevent'];
    return tipKeywords.some(keyword => input.includes(keyword));
  }

  // Get security tips
  getSecurityTips(language) {
    const tips = this.knowledgeBase.securityTips;
    
    if (language === 'hi') {
      return '🛡️ साइबर सुरक्षा सुझाव:\n\n' +
             '1. कभी भी OTP किसी के साथ साझा न करें\n' +
             '2. बैंक कभी SMS से पासवर्ड नहीं मांगते\n' +
             '3. लिंक पर क्लिक करने से पहले भेजने वाले को जांचें\n' +
             '4. मजबूत, अद्वितीय पासवर्ड का उपयोग करें\n' +
             '5. सभी खातों पर 2FA सक्षम करें\n' +
             '6. सॉफ्टवेयर को अपडेट रखें\n' +
             '7. अनचाही कॉल से सावधान रहें\n' +
             '8. क्लिक करने से पहले URL जांचें\n' +
             '9. संदिग्ध संदेशों की रिपोर्ट करें\n' +
             '10. केवल आधिकारिक ऐप्स का उपयोग करें';
    } else {
      return '🛡️ Cyber Security Tips:\n\n' +
             '1. Never share OTP with anyone\n' +
             '2. Banks never ask for passwords via SMS\n' +
             '3. Verify sender before clicking links\n' +
             '4. Use strong, unique passwords\n' +
             '5. Enable 2FA on all accounts\n' +
             '6. Keep software updated\n' +
             '7. Be cautious of unsolicited calls\n' +
             '8. Check URLs before clicking\n' +
             '9. Report suspicious messages\n' +
             '10. Use official apps only';
    }
  }

  // Check if user wants scam information
  isScamInfoRequest(input) {
    const scamKeywords = ['scam', 'fraud', 'cheat', 'fake', 'common', 'types'];
    return scamKeywords.some(keyword => input.includes(keyword));
  }

  // Get scam information
  getScamInformation(input, language) {
    const scams = this.knowledgeBase.commonScams;
    
    if (language === 'hi') {
      return '⚠️ आम धोखाधड़ी के प्रकार:\n\n' +
             '1. नकली लॉटरी जीत\n' +
             '2. नकली नौकरी के प्रस्ताव\n' +
             '3. नकली लोन मंजूरी\n' +
             '4. नकली बैंक अलर्ट\n' +
             '5. नकली सरकारी योजनाएं\n' +
             '6. नकली निवेश के अवसर\n' +
             '7. नकली दान के अनुरोध\n' +
             '8. नकली तकनीकी सहायता\n' +
             '9. नकली रोमांस स्कैम\n' +
             '10. नकली क्रिप्टोकरेंसी ऑफर\n\n' +
             'याद रखें: अगर कुछ बहुत अच्छा लगता है, तो यह संभवतः धोखा है!';
    } else {
      return '⚠️ Common Types of Scams:\n\n' +
             '1. Fake lottery winnings\n' +
             '2. Fake job offers\n' +
             '3. Fake loan approvals\n' +
             '4. Fake bank alerts\n' +
             '5. Fake government schemes\n' +
             '6. Fake investment opportunities\n' +
             '7. Fake charity requests\n' +
             '8. Fake tech support\n' +
             '9. Fake romance scams\n' +
             '10. Fake cryptocurrency offers\n\n' +
             'Remember: If it sounds too good to be true, it probably is!';
    }
  }

  // Check if user needs emergency help
  isEmergencyRequest(input) {
    const emergencyKeywords = ['emergency', 'help', 'urgent', 'fraud', 'stolen', 'hacked'];
    return emergencyKeywords.some(keyword => input.includes(keyword));
  }

  // Get emergency help
  getEmergencyHelp(language) {
    const contacts = this.knowledgeBase.emergencyContacts;
    
    if (language === 'hi') {
      return '🚨 आपातकालीन सहायता:\n\n' +
             '• साइबर अपराध: 1930\n' +
             '• पुलिस: 100\n' +
             '• महिला हेल्पलाइन: 181\n' +
             '• बाल हेल्पलाइन: 1098\n\n' +
             'तुरंत कार्रवाई करें:\n' +
             '1. अपने बैंक को सूचित करें\n' +
             '2. अपने पासवर्ड बदलें\n' +
             '3. संदिग्ध गतिविधि की रिपोर्ट करें\n' +
             '4. अपने डिवाइस को स्कैन करें';
    } else {
      return '🚨 Emergency Help:\n\n' +
             '• Cyber Crime: 1930\n' +
             '• Police: 100\n' +
             '• Women Helpline: 181\n' +
             '• Child Helpline: 1098\n\n' +
             'Take immediate action:\n' +
             '1. Notify your bank\n' +
             '2. Change your passwords\n' +
             '3. Report suspicious activity\n' +
             '4. Scan your device';
    }
  }

  // Check if user needs general help
  isHelpRequest(input) {
    const helpKeywords = ['help', 'how', 'what', 'why', 'when', 'where'];
    return helpKeywords.some(keyword => input.includes(keyword));
  }

  // Get general help
  getGeneralHelp(language) {
    if (language === 'hi') {
      return '🤖 मैं आपकी कैसे मदद कर सकता हूं:\n\n' +
             '• संदिग्ध संदेशों का विश्लेषण करें\n' +
             '• साइबर सुरक्षा सुझाव दें\n' +
             '• धोखाधड़ी के बारे में जानकारी दें\n' +
             '• आपातकालीन सहायता प्रदान करें\n' +
             '• सामान्य प्रश्नों के उत्तर दें\n\n' +
             'बस अपना प्रश्न टाइप करें या ऊपर दिए गए विकल्पों में से चुनें।';
    } else {
      return '🤖 How I can help you:\n\n' +
             '• Analyze suspicious messages\n' +
             '• Provide cyber security tips\n' +
             '• Share fraud information\n' +
             '• Offer emergency assistance\n' +
             '• Answer general questions\n\n' +
             'Just type your question or choose from the options above.';
    }
  }

  // Get default response for other queries
  getDefaultResponse(input, language) {
    if (language === 'hi') {
      return 'मैं आपकी मदद करने के लिए यहां हूं! मैं साइबर सुरक्षा, धोखाधड़ी का पता लगाने और सामान्य प्रश्नों के बारे में जानकारी प्रदान कर सकता हूं।\n\nकृपया अपना प्रश्न स्पष्ट करें या ऊपर दिए गए विकल्पों में से चुनें।';
    } else {
      return 'I\'m here to help you! I can provide information about cyber security, fraud detection, and answer general questions.\n\nPlease clarify your question or choose from the options above.';
    }
  }

  // Get fallback response when AI fails
  getFallbackResponse() {
    const currentLanguage = LanguageService.getCurrentLanguage();
    
    if (currentLanguage === 'hi') {
      return 'क्षमा करें, मैं अभी आपकी मदद नहीं कर सकता। कृपया बाद में पुनः प्रयास करें या सीधे 1930 पर कॉल करें।';
    } else {
      return 'Sorry, I can\'t help you right now. Please try again later or call 1930 directly.';
    }
  }

  // Save conversation history
  async saveConversationHistory() {
    try {
      await AsyncStorage.setItem('ai_conversation_history', JSON.stringify(this.conversationHistory));
    } catch (error) {
      console.error('Error saving conversation history:', error);
    }
  }

  // Load conversation history
  async loadConversationHistory() {
    try {
      const history = await AsyncStorage.getItem('ai_conversation_history');
      if (history) {
        this.conversationHistory = JSON.parse(history);
      }
    } catch (error) {
      console.error('Error loading conversation history:', error);
    }
  }

  // Clear conversation history
  async clearConversationHistory() {
    try {
      await AsyncStorage.removeItem('ai_conversation_history');
      this.conversationHistory = [];
    } catch (error) {
      console.error('Error clearing conversation history:', error);
    }
  }

  // Get conversation statistics
  getConversationStats() {
    const totalMessages = this.conversationHistory.length;
    const userMessages = this.conversationHistory.filter(msg => msg.type === 'user').length;
    const aiMessages = this.conversationHistory.filter(msg => msg.type === 'ai').length;
    
    return {
      totalMessages,
      userMessages,
      aiMessages,
      lastActivity: this.conversationHistory.length > 0 ? 
        this.conversationHistory[this.conversationHistory.length - 1].timestamp : null
    };
  }
}

export default new AIAssistantService();
