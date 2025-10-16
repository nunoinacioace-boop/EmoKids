import React from 'react';
import { Stack } from 'expo-router';
import { AppProvider } from '../contexts/AppContext';
import { LanguageProvider } from '../contexts/LanguageContext';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AppProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        />
      </AppProvider>
    </LanguageProvider>
  );
}