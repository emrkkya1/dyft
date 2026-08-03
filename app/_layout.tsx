import '../global.css';

import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';

import { AppProvider } from '@/components/app-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout(): React.ReactNode {
  const [fontsLoaded] = useFonts({ DMSerifDisplay_400Regular, Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="chain/create" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chain/day" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chain/invite" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chain/settings" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chains" options={{ presentation: 'formSheet' }} />
        <Stack.Screen name="invite" />
      </Stack>
    </AppProvider>
  );
}
