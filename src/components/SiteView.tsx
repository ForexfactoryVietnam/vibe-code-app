// Native: embedded frogvu.com page (forum keeps its login cookie).
import { ComponentType, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { WebView as RNWebView, WebViewNavigation, WebViewProps } from 'react-native-webview';
import { useTheme } from '../theme';
import { Button, Muted } from './ui';

// The package's class typing defaults its generic to `undefined`, which collapses props to `never`.
const WebView = RNWebView as unknown as ComponentType<WebViewProps>;

const OWN = /^https:\/\/(www\.)?frogvu\.com(\/|$)/;

export function SiteView({ url }: { url: string }) {
  const t = useTheme();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: t.bg }}>
        <Muted>Không tải được trang. Kiểm tra kết nối mạng.</Muted>
        <Button label="Thử lại" onPress={() => { setFailed(false); setAttempt((n) => n + 1); }} />
      </View>
    );
  }

  return (
    <WebView
      key={attempt}
      source={{ uri: url }}
      style={{ flex: 1, backgroundColor: t.bg }}
      sharedCookiesEnabled
      pullToRefreshEnabled
      allowsBackForwardNavigationGestures
      startInLoadingState
      renderLoading={() => <ActivityIndicator style={{ flex: 1 }} color={t.jade} />}
      onError={() => setFailed(true)}
      // Links leaving frogvu.com (Telegram, YouTube…) open in their own app.
      onShouldStartLoadWithRequest={(req: WebViewNavigation) => {
        if (OWN.test(req.url) || req.url.startsWith('about:')) return true;
        Linking.openURL(req.url).catch(() => {});
        return false;
      }}
    />
  );
}
