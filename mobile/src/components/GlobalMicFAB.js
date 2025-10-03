import React from 'react';
import { TouchableOpacity, View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVoice } from '../voice/VoiceProvider';
import { useTranslation } from 'react-i18next';

export default function GlobalMicFAB({ onTranscript }) {
  const { isListening, start, stop } = useVoice();
  const { i18n } = useTranslation();
  const localeMap = { 
    hi: 'hi-IN', 
    en: 'en-IN', 
    pa: 'pa-IN',
    bhojpuri: 'hi-IN',
    haryanvi: 'hi-IN',
    tamil: 'ta-IN',
    telugu: 'te-IN',
    kannada: 'kn-IN',
    malayalam: 'ml-IN',
    bengali: 'bn-IN',
    gujarati: 'gu-IN'
  };
  const locale = localeMap[i18n.language] || 'en-IN';

  const toggle = async () => {
    if (isListening) await stop();
    else await start(locale);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <TouchableOpacity style={[styles.fab, isListening && styles.fabActive]} onPress={toggle} activeOpacity={0.9}>
        <Ionicons name={isListening ? 'mic' : 'mic-outline'} size={24} color="#fff" />
        <Text style={styles.label}>{isListening ? '...' : ''}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    backgroundColor: '#2563eb',
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 6,
  },
  fabActive: {
    backgroundColor: '#ef4444',
  },
  label: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
});


