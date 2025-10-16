import React from 'react';
import { Slot } from 'expo-router';
import { AppProvider } from '../contexts/AppContext';
import { LanguageProvider } from '../contexts/LanguageContext';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AppProvider>
        <Slot />
      </AppProvider>
    </LanguageProvider>
  );
}