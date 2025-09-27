import React from 'react';
import { Stack } from 'expo-router';
import { AppProvider } from '../contexts/AppContext';

export default function RootLayout() {
  return (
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
        <Stack.Screen name="selecionar-crianca" />
        <Stack.Screen name="selecionar-atitude" />
        <Stack.Screen name="sugestoes" />
      </Stack>
    </AppProvider>
  );
}