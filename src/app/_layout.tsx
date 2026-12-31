import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { BlockerSync } from '@/components/BlockerSync';
import { FontFamily } from '@/constants/design';
import { CLAY } from '@/theme/clay';
import { AppProvider } from '@/store/app-store';

// Surface the real message behind "null. null" JS logger errors in Metro.
const ErrorUtilsAny = (globalThis as any).ErrorUtils;
if (ErrorUtilsAny?.setGlobalHandler) {
  const prev = ErrorUtilsAny.getGlobalHandler?.();
  ErrorUtilsAny.setGlobalHandler((error: any, isFatal?: boolean) => {
    console.error('[FocusShield][GlobalError]', error, error?.stack);
    if (prev) prev(error, isFatal);
  });
}

SplashScreen.preventAutoHideAsync().catch(() => {});

const FocusNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: CLAY.berry,
    background: CLAY.bg,
    card: CLAY.surface,
    text: CLAY.text,
    border: CLAY.almondDeep,
    notification: CLAY.apricot,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts([
    {
      fontFamily: FontFamily.display,
      fontDefinitions: [
        { path: require('@/assets/fonts/PlusJakartaSans-600.ttf'), weight: 600 },
        { path: require('@/assets/fonts/PlusJakartaSans-700.ttf'), weight: 700 },
        { path: require('@/assets/fonts/PlusJakartaSans-800.ttf'), weight: 800 },
      ],
    },
    {
      fontFamily: FontFamily.body,
      fontDefinitions: [
        { path: require('@/assets/fonts/InstrumentSans-400.ttf'), weight: 400 },
        { path: require('@/assets/fonts/InstrumentSans-500.ttf'), weight: 500 },
        { path: require('@/assets/fonts/InstrumentSans-600.ttf'), weight: 600 },
      ],
    },
    {
      fontFamily: FontFamily.mono,
      fontDefinitions: [
        { path: require('@/assets/fonts/RedHatMono-600.ttf'), weight: 600 },
        { path: require('@/assets/fonts/RedHatMono-700.ttf'), weight: 700 },
      ],
    },
  ]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(CLAY.bg).catch(() => {});
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <ThemeProvider value={FocusNavTheme}>
      <StatusBar style="dark" />
      <AppProvider>
      <BlockerSync />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: CLAY.bg },
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="focus-timer" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="app-picker"
          options={{ presentation: 'modal', animation: 'slide_from_bottom', headerShown: false }}
        />
        <Stack.Screen
          name="notif-picker"
          options={{ presentation: 'modal', animation: 'slide_from_bottom', headerShown: false }}
        />
        <Stack.Screen name="interception" options={{ animation: 'fade' }} />
        <Stack.Screen name="planner" />
        <Stack.Screen name="rooms" />
        <Stack.Screen name="rewards" />
        <Stack.Screen name="detox" />
        <Stack.Screen name="heatmap" />
      </Stack>
      </AppProvider>
    </ThemeProvider>
  );
}


