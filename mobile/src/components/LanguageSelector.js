import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { setLanguage } from '../i18n';

const languages = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'bhojpuri', label: 'भोजपुरी' },
  { code: 'haryanvi', label: 'हरियाणवी' },
  { code: 'tamil', label: 'தமிழ்' },
  { code: 'telugu', label: 'తెలుగు' },
  { code: 'kannada', label: 'ಕನ್ನಡ' },
  { code: 'malayalam', label: 'മലയാളം' },
  { code: 'bengali', label: 'বাংলা' },
  { code: 'gujarati', label: 'ગુજરાતી' }
];

export default function LanguageSelector() {
  const { i18n } = useTranslation();

  const onChange = async (value) => {
    await setLanguage(value);
  };

  return (
    <View>
      <Picker selectedValue={i18n.language} onValueChange={onChange} mode="dropdown">
        {languages.map((l) => (
          <Picker.Item key={l.code} label={l.label} value={l.code} />
        ))}
      </Picker>
    </View>
  );
}


