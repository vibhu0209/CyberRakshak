import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from '../../locales/en.json';
import hi from '../../locales/hi.json';
import pa from '../../locales/pa.json';
import bhojpuri from '../../locales/bhojpuri.json';
import haryanvi from '../../locales/haryanvi.json';
import tamil from '../../locales/tamil.json';
import telugu from '../../locales/telugu.json';
import kannada from '../../locales/kannada.json';
import malayalam from '../../locales/malayalam.json';
import bengali from '../../locales/bengali.json';
import gujarati from '../../locales/gujarati.json';

const STORAGE_KEY = 'selectedLanguage';

export async function setupI18n() {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  const lng = saved || 'en';

  await i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v3',
      lng,
      fallbackLng: 'en',
      resources: {
        en: { translation: en },
        hi: { translation: hi },
        pa: { translation: pa },
        bhojpuri: { translation: bhojpuri },
        haryanvi: { translation: haryanvi },
        tamil: { translation: tamil },
        telugu: { translation: telugu },
        kannada: { translation: kannada },
        malayalam: { translation: malayalam },
        bengali: { translation: bengali },
        gujarati: { translation: gujarati },
      },
      interpolation: { escapeValue: false },
    });

  return i18n;
}

export async function setLanguage(lng) {
  await i18n.changeLanguage(lng);
  await AsyncStorage.setItem(STORAGE_KEY, lng);
}

export default i18n;

