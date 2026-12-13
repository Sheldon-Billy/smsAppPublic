import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppStore } from '../store';
import { Appearance, useColorScheme } from 'react-native';
import { PinLock } from '../components/PinLock';

export default function RootLayout() {
  const { seedIfEmpty, isHydrated, settings } = useAppStore();
  const systemScheme = useColorScheme();

  useEffect(() => {
    if (isHydrated) {
      seedIfEmpty();
    }
  }, [isHydrated, seedIfEmpty]);

  useEffect(() => {
    Appearance.setColorScheme(settings.theme === 'system' ? null : settings.theme);
  }, [settings.theme]);

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && systemScheme === 'dark');

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <PinLock>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: isDark ? '#121212' : '#ffffff' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="conversation/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
          <Stack.Screen name="settings" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
        </Stack>
      </PinLock>
    </GestureHandlerRootView>
  );
}
