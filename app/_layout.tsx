import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initAuth } from '../src/lib/frogvu';
import { syncSoon } from '../src/lib/cloud';
import { useTheme } from '../src/theme';

export default function RootLayout() {
  const t = useTheme();
  useEffect(() => {
    initAuth().then(syncSoon);
    // Mở lại app -> kéo dữ liệu mới từ web.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && syncSoon());
    return () => sub.remove();
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.jadeDeep },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitle: 'Quay lại',
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="topic/[id]" options={{ title: 'Chủ đề' }} />
        <Stack.Screen name="new-topic" options={{ title: 'Chủ đề mới', presentation: 'modal' }} />
        <Stack.Screen name="account" options={{ title: 'Tài khoản' }} />
        <Stack.Screen name="journal" options={{ title: 'Nhật ký giao dịch' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
