import { useCallback, useEffect, useRef } from 'react';
import type { FrameProps } from './GroveFrame';

export default function GroveFrame({ active, html, title, onRetry }: FrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const syncActive = useCallback(() => {
    frame.current?.contentWindow?.postMessage(active ? 'grove:active' : 'grove:sleep', '*');
  }, [active]);
  useEffect(syncActive, [syncActive]);
  useEffect(() => {
    function message(event: MessageEvent) {
      if (event.source === frame.current?.contentWindow && event.data === 'lion-grove:retry') onRetry();
    }
    window.addEventListener('message', message);
    frame.current?.focus();
    return () => window.removeEventListener('message', message);
  }, [onRetry]);
  return (
    <iframe
      ref={frame}
      onLoad={syncActive}
      title={title}
      srcDoc={html}
      sandbox="allow-scripts"
      style={{ display: 'block', flex: 1, width: '100%', border: 0, backgroundColor: '#324e42' }}
    />
  );
}
