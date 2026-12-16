import { useEffect, useRef, useState } from 'react';
import { AppState, type View } from 'react-native';
import { captureDrawing, releaseDrawing, saveDrawing, shareDrawing } from '../services/drawingExport';
import type { AppLanguage } from '../localization';

export function useDrawingExport(language: AppLanguage) {
  const previewRef = useRef<View>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [authorized, setAuthorized] = useState(false);
  const [holding, setHolding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locked = useRef(false);
  const mounted = useRef(true);
  const uriRef = useRef<string | null>(null);
  function cancelHold() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }
  function startHold() {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      setAuthorized(true);
    }, 3000);
  }
  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active' && timer.current) { clearTimeout(timer.current); timer.current = null; setHolding(false); }
    });
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
      subscription.remove();
      if (uriRef.current && !locked.current) releaseDrawing(uriRef.current);
    };
  }, []);
  async function run(action: 'share' | 'save') {
    if (!authorized || locked.current || !size.width) return;
    locked.current = true;
    setBusy(true);
    setMessage('');
    try {
      const uri = uriRef.current ?? await captureDrawing(previewRef, size);
      uriRef.current = uri;
      if (!mounted.current) return;
      if (action === 'share') await shareDrawing(uri, language);
      else { await saveDrawing(uri); if (mounted.current) setMessage('Drawing saved!'); }
    } catch {
      if (mounted.current) setMessage('Could not share or save the drawing. Please try again.');
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
      else if (uriRef.current) releaseDrawing(uriRef.current);
    }
  }
  return { previewRef, setSize, authorized, holding, busy, message, startHold, cancelHold, run };
}
