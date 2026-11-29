import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ColorValue, Platform, Text, View } from 'react-native';
import { shadow, useTheme } from '../../src/theme';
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
        tabBarStyle: { backgroundColor: t.card, borderTopWidth: 0, height: Platform.OS === 'ios' ? 86 : 66, paddingTop: 6, ...shadow, shadowOffset: { width: 0, height: -4 } },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: Platform.OS === 'ios' ? 0 : 6 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', tabBarIcon: icon('home'), headerShown: false }} />
      <Tabs.Screen name="forum" options={{ title: 'Diễn đàn', tabBarIcon: icon('chatbubbles') }} />
      <Tabs.Screen
        name="arena"
        options={{
          title: 'Đấu trường',
          tabBarIcon: ({ focused }) => (
            <View style={{ width: 54, height: 54, borderRadius: 27, marginTop: -22, backgroundColor: focused ? t.gold : t.jade, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: t.card, ...shadow }}>
              <Ionicons name="game-controller" size={26} color={focused ? '#0F1F18' : '#FFFFFF'} />
            </View>
          ),
        }}
      />
      <Tabs.Screen name="learn" options={{ title: 'Học', tabBarIcon: icon('school') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Lịch tin', tabBarIcon: icon('calendar') }} />
    </Tabs>
  );
}
