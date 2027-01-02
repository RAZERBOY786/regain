import { DefaultTheme, Stack, ThemeProvider, router, usePathname } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { BlockerSync } from '@/components/BlockerSync';
import { LandingAnimation } from '@/components/LandingAnimation';
import { LiquidGlassBackground } from '@/components/LiquidGlassBackground';
import { FontFamily } from '@/constants/design';
import { CLAY } from '@/theme/clay';
import { AppTheme } from '@/lib/kit-theme';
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
SplashScreen.setOptions({ duration: 300, fade: true });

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
        {
          path: require('@expo-google-fonts/bricolage-grotesque/600SemiBold/BricolageGrotesque_600SemiBold.ttf'),
          weight: 600,
        },
        {
          path: require('@expo-google-fonts/bricolage-grotesque/700Bold/BricolageGrotesque_700Bold.ttf'),
          weight: 700,
        },
        {
          path: require('@expo-google-fonts/bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf'),
          weight: 800,
        },
      ],
    },
    {
      fontFamily: FontFamily.body,
      fontDefinitions: [
        { path: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'), weight: 400 },
        { path: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'), weight: 500 },
        { path: require('@expo-google-fonts/dm-sans/600SemiBold/DMSans_600SemiBold.ttf'), weight: 600 },
        { path: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'), weight: 700 },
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

  // Shown only once per app launch (cold open) — never on tab switches,
  // in-app navigation, or returning from the background.
  const [showLanding, setShowLanding] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      const frame = requestAnimationFrame(() => {
        SplashScreen.hideAsync().catch(() => {});
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [fontsLoaded, fontsError]);

  const handleLandingFinish = useCallback(() => {
    setShowLanding(false);
    // Reveal Home (already mounted underneath on a normal launch).
    if (pathname !== '/' && pathname !== '/index') {
      router.replace('/');
    }
  }, [pathname]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <AppTheme>
      <ThemeProvider value={FocusNavTheme}>
        <StatusBar style="dark" />
        <AppProvider>
          <BlockerSync />
          <GestureHandlerRootView style={styles.root}>
            <LiquidGlassBackground />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: 'transparent' },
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
            {showLanding ? <LandingAnimation onFinish={handleLandingFinish} /> : null}
          </GestureHandlerRootView>
        </AppProvider>
      </ThemeProvider>
    </AppTheme>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CLAY.bg,
  },
});


