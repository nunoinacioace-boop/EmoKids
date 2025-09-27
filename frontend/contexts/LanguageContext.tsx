import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTranslations, Translations } from '../i18n/translations';

interface LanguageContextType {
  language: string;
  translations: Translations;
  setLanguage: (lang: string) => Promise<void>;
  availableLanguages: Array<{
    code: string;
    name: string;
    nativeName: string;
    flag: string;
  }>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = '@family_emotions_language';

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<string>('pt'); // Default to Portuguese
  const [translations, setTranslations] = useState<Translations>(getTranslations('pt'));

  const availableLanguages = [
    {
      code: 'pt',
      name: 'Português',
      nativeName: 'Português',
      flag: '🇵🇹'
    },
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      flag: '🇬🇧'
    },
    {
      code: 'es',
      name: 'Español',
      nativeName: 'Español',
      flag: '🇪🇸'
    },
    {
      code: 'fr',
      name: 'Français',
      nativeName: 'Français',
      flag: '🇫🇷'
    }
  ];

  // Load saved language on app start
  useEffect(() => {
    loadSavedLanguage();
  }, []);

  // Update translations when language changes
  useEffect(() => {
    setTranslations(getTranslations(language));
  }, [language]);

  const loadSavedLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage && ['pt', 'en', 'es', 'fr'].includes(savedLanguage)) {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.error('Error loading saved language:', error);
      // Keep default language (pt)
    }
  };

  const setLanguage = async (lang: string) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      setLanguageState(lang);
      console.log(`Language changed to: ${lang}`);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const contextValue: LanguageContextType = {
    language,
    translations,
    setLanguage,
    availableLanguages,
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};