import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initAuth } from '../src/lib/frogvu';
import { syncSoon } from '../src/lib/cloud';
import { initModeration } from '../src/lib/moderation';
import { loadGame } from '../src/game/store';
import { ScreenError } from '../src/components/ScreenError';
import { AccountButton } from '../src/components/forum';
import { useTheme } from '../src/theme';

export default function RootLayout() {
  const t = useTheme();
  useEffect(() => {
    initAuth().then(syncSoon);
    initModeration();
    loadGame();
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
        <Stack.Screen name="index" options={{ headerShown: false, title: 'Sảnh' }} />
        <Stack.Screen name="arena" options={{ title: 'Xếp hạng & luật chơi' }} />
        <Stack.Screen name="academy" options={{ title: 'Học viện 100 cấp' }} />
        <Stack.Screen name="academy-play" options={{ title: 'Học viện', gestureEnabled: false }} />
        <Stack.Screen name="learn" options={{ title: 'Bài học' }} />
        <Stack.Screen name="forum" options={{ title: 'Diễn đàn', headerRight: () => <AccountButton /> }} />
        <Stack.Screen name="calendar" options={{ title: 'Lịch tin' }} />
        <Stack.Screen name="market" options={{ title: 'Thị trường' }} />
        <Stack.Screen name="topic/[id]" options={{ title: 'Chủ đề' }} />
        <Stack.Screen name="new-topic" options={{ title: 'Chủ đề mới', presentation: 'modal' }} />
        <Stack.Screen name="account" options={{ title: 'Tài khoản' }} />
        <Stack.Screen name="journal" options={{ title: 'Nhật ký giao dịch' }} />
        <Stack.Screen name="terms" options={{ title: 'Nội quy cộng đồng' }} />
        <Stack.Screen name="about" options={{ title: 'Giới thiệu' }} />
        <Stack.Screen name="tools" options={{ title: 'Công cụ' }} />
        <Stack.Screen name="invite" options={{ title: 'Mời bạn bè' }} />
        <Stack.Screen name="match" options={{ title: 'Đấu trường', gestureEnabled: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}

// Lỗi bất ngờ ở một màn hình: hiện thông báo + nút thử lại thay vì văng app.
export const ErrorBoundary = ScreenError;
