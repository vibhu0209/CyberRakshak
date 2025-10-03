import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

let VoiceModule = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  VoiceModule = require('react-native-voice');
} catch (e) {
  VoiceModule = null;
}

const VoiceContext = createContext({
  isListening: false,
  transcript: '',
  start: async (locale) => {},
  stop: async () => {},
  clear: () => {},
});

export function useVoice() {
  return useContext(VoiceContext);
}

export function VoiceProvider({ children, onTranscript }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    (async () => {
      try {
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          await Audio.requestPermissionsAsync();
        }
      } catch {}
    })();
  }, []);

  useEffect(() => {
    if (!VoiceModule) return;
    const Voice = VoiceModule.default || VoiceModule;
    const onResults = (e) => {
      const txt = e?.value?.[0] || '';
      setTranscript(txt);
      if (onTranscript) onTranscript(txt);
    };
    const onError = () => setIsListening(false);
    Voice.onSpeechResults = onResults;
    Voice.onSpeechError = onError;
    return () => {
      Voice.destroy?.();
      Voice.removeAllListeners?.();
    };
  }, [onTranscript]);

  const start = async (locale = 'en-IN') => {
    if (isListening) return;
    setTranscript('');
    if (VoiceModule) {
      const Voice = VoiceModule.default || VoiceModule;
      try {
        await Voice.start(locale);
        setIsListening(true);
      } catch {}
    } else {
      // Fallback: play a short cue; no STT in Expo Go
      try {
        await Speech.speak('Listening', { language: locale });
      } catch {}
      setIsListening(true);
    }
  };

  const stop = async () => {
    if (!isListening) return;
    if (VoiceModule) {
      const Voice = VoiceModule.default || VoiceModule;
      try {
        await Voice.stop();
      } catch {}
    }
    setIsListening(false);
  };

  const clear = () => setTranscript('');

  return (
    <VoiceContext.Provider value={{ isListening, transcript, start, stop, clear }}>
      {children}
    </VoiceContext.Provider>
  );
}


