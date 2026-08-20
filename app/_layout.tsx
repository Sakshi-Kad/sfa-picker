import { Stack } from 'expo-router';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { HemasTheme } from '@/constants/theme';
import { AppProvider } from '@/context/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: HemasTheme.colors.bgLight },
          headerBackTitle: '',
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: '#FFFFFF',
          headerStyle: { backgroundColor: HemasTheme.colors.primary },
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen
          name="(tabs)"
          options={{
            headerBackTitle: '',
          }}
        />
        <Stack.Screen
          name="pick/[id]"
          options={{
            headerShown: true,
            headerTitle: 'Pick Details',
            headerBackTitle: '',
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
        <Stack.Screen
          name="product/[id]"
          options={{
            headerShown: true,
            headerTitle: 'Product Details',
            headerBackTitle: '',
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
        <Stack.Screen
          name="sync"
          options={{
            headerShown: true,
            headerTitle: 'Offline Sync',
            headerBackTitle: '',
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
      </Stack>
    </AppProvider>
  );
}
