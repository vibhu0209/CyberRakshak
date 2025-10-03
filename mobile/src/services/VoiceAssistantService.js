import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import LanguageService from './LanguageService';

class VoiceAssistantService {
  constructor() {
    this.isListening = false;
    this.recording = null;
    this.recordingUri = null;
    this.setupAudio();
  }

  async setupAudio() {
    try {
      // Request mic permissions explicitly
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Audio.requestPermissionsAsync();
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
    } catch (error) {
      console.error('Error setting up audio:', error);
    }
  }

  // Text to Speech
  async speak(text, language = null) {
    try {
      const voiceLanguage = language || LanguageService.getVoiceLanguage();
      
      // Stop any ongoing speech
      await Speech.stop();
      
      // Speak the text
      await Speech.speak(text, {
        language: voiceLanguage,
        pitch: 1.0,
        rate: 0.8, // Slower for rural users
        volume: 1.0,
      });
    } catch (error) {
      console.error('Error speaking:', error);
    }
  }

  // Start listening for voice input
  async startListening() {
    try {
      if (this.isListening) {
        await this.stopListening();
      }

      this.isListening = true;
      
      // Create new recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG4AAC,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });

      await recording.startAsync();
      this.recording = recording;
      
      return true;
    } catch (error) {
      console.error('Error starting recording:', error);
      this.isListening = false;
      return false;
    }
  }

  // Stop listening and get the recorded audio
  async stopListening() {
    try {
      if (!this.isListening || !this.recording) {
        return null;
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recordingUri = uri;
      this.isListening = false;
      this.recording = null;
      
      return uri;
    } catch (error) {
      console.error('Error stopping recording:', error);
      this.isListening = false;
      return null;
    }
  }

  // Process voice input (simplified - in real app, you'd use speech recognition)
  async processVoiceInput(audioUri) {
    try {
      // For demo purposes, we'll simulate voice recognition
      // In a real app, you'd send the audio to a speech recognition service
      const mockTranscription = await this.simulateVoiceRecognition();
      return mockTranscription;
    } catch (error) {
      console.error('Error processing voice input:', error);
      return null;
    }
  }

  // Enhanced voice recognition with regional dialect support
  async simulateVoiceRecognition() {
    // This simulates regional dialect recognition
    // In production, integrate with Google Speech-to-Text with regional models
    const regionalMessages = [
      // Hindi/Hinglish variations
      "Aapka loan approve ho gaya hai, click karein",
      "SBI account mein paise aa gaye hain",
      "बधाई हो, आपने लॉटरी जीती है",
      "Electricity bill pay karna hai",
      "UPI PIN verify karo",
      
      // Bhojpuri style
      "Tohar loan approve baa, click kar",
      "SBI mein paisa aa gail",
      "बधाई हो, तोहार लॉटरी लागल",
      "बिजली का बिल देना होई",
      
      // South Indian style
      "Loan approve aayidhe, click maadi",
      "SBI account alli money bandide",
      "Congratulations, lottery jitidhe",
      "Electricity bill kattbeku",
      
      // Punjabi style
      "Tuhada loan approve ho gaya, click karo",
      "SBI account ch paise aa gaye ne",
      "Mubarak ho, lottery jeet gaye o",
      "Electricity bill pay karna hai",
      
      // Bengali style
      "Aapnar loan approve hoyeche, click korun",
      "SBI account e taka eseche",
      "অভিনন্দন, লটারি জিতেছেন",
      "Electricity bill pay korte hobe",
      
      // Gujarati style
      "Tamaro loan approve thai gayu, click karo",
      "SBI account ma paisa avyu",
      "અભિનંદન, લોટરી જીત્યા",
      "Electricity bill pay karvo"
    ];
    
    return regionalMessages[Math.floor(Math.random() * regionalMessages.length)];
  }

  // Voice assistant responses
  async respondToUser(input) {
    const language = LanguageService.getCurrentLanguage();
    
    if (language === 'hi') {
      await this.speak(`मैंने आपका संदेश सुना: ${input}. अब मैं इसे जांच रहा हूँ।`);
    } else {
      await this.speak(`I heard your message: ${input}. Now I am checking it.`);
    }
  }

  // Get listening status
  isCurrentlyListening() {
    return this.isListening;
  }

  // Clean up resources
  async cleanup() {
    try {
      if (this.recording) {
        await this.recording.stopAndUnloadAsync();
      }
      await Speech.stop();
      this.isListening = false;
    } catch (error) {
      console.error('Error cleaning up voice assistant:', error);
    }
  }
}

export default new VoiceAssistantService();
