import { Stack } from 'expo-router';
import { SiteView } from '../src/components/SiteView';
import { LINKS } from '../src/lib/api';
import { useTheme } from '../src/theme';

export default function Forum() {
  const t = useTheme();
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Diễn đàn',
          headerBackTitle: 'Quay lại',
          headerStyle: { backgroundColor: t.jadeDeep },
          headerTintColor: '#FFFFFF',
        }}
      />
      <SiteView url={LINKS.forum} />
    </>
  );
}
