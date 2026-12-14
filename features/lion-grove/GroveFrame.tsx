import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

export type FrameProps = {
  active: boolean;
  html: string;
  title: string;
  onRetry: () => void;
  onError: () => void;
};

export default function GroveFrame({ active, html, title, onRetry, onError }: FrameProps) {
  const frame = useRef<WebView>(null);
  const syncActive = useCallback(() => {
    const state = active ? 'grove:active' : 'grove:sleep';
    frame.current?.injectJavaScript(
      `document.documentElement.dataset.hostActive='${active}';window.dispatchEvent(new CustomEvent('grove:state',{detail:'${state}'}));true;`,
    );
  }, [active]);
  useEffect(syncActive, [syncActive]);
  const source = useMemo(() => ({ html }), [html]);
  return (
    <WebView
      ref={frame}
      onLoad={syncActive}
      accessibilityLabel={title}
      style={styles.frame}
      source={source}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(request) =>
        request.url === 'about:blank' || request.url.startsWith('data:text/html')
      }
      mediaPlaybackRequiresUserAction={false}
      scrollEnabled={false}
      onError={onError}
      onRenderProcessGone={onError}
      onContentProcessDidTerminate={onError}
      onMessage={(event) => {
        if (event.nativeEvent.data === 'retry') onRetry();
      }}
    />
  );
}
const styles = StyleSheet.create({ frame: { flex: 1, backgroundColor: '#324e42' } });
