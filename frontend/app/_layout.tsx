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
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="nova-situacao" />
          <Stack.Screen name="historico" />
          <Stack.Screen name="perfis" />
          <Stack.Screen name="criar-perfil" />
          <Stack.Screen name="selecionar-atitude" />
          <Stack.Screen name="sugestoes" />
          <Stack.Screen name="configuracoes" />
        </Stack>
      </AppProvider>
    </LanguageProvider>
  );
}