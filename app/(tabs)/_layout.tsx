import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ColorValue, Text } from 'react-native';
import { useTheme } from '../../src/theme';
import { AccountButton } from '../../src/components/forum';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (name: IconName) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.jadeDeep },
        headerTintColor: '#FFFFFF',
        headerTitle: ({ children }) => (
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>
            Frog<Text style={{ color: t.gold }}>Vu</Text>
            <Text style={{ color: '#A3C4B2', fontWeight: '500', fontSize: 15 }}>{children ? `  ·  ${children}` : ''}</Text>
          </Text>
        ),
        headerRight: () => <AccountButton />,
        tabBarActiveTintColor: t.jade,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', tabBarIcon: icon('home-outline'), headerShown: false }} />
      <Tabs.Screen name="forum" options={{ title: 'Diễn đàn', tabBarIcon: icon('chatbubbles-outline') }} />
      <Tabs.Screen name="learn" options={{ title: 'Học', tabBarIcon: icon('school-outline') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Lịch tin', tabBarIcon: icon('calendar-outline') }} />
      <Tabs.Screen name="tools" options={{ title: 'Công cụ', tabBarIcon: icon('calculator-outline') }} />
    </Tabs>
  );
}
