// Web preview build: react-native-webview has no web support, use an iframe.
import { createElement } from 'react';

export function SiteView({ url }: { url: string }) {
  return createElement('iframe', { src: url, title: 'FrogVu', style: { border: 0, flex: 1, width: '100%', height: '100%' } });
}
