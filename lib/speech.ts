'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
  onend: () => void;
  onerror: (e: { error: string }) => void;
}
type Maker = new () => Recognition;
const maker = (): Maker | undefined => {
  const w = window as unknown as { SpeechRecognition?: Maker; webkitSpeechRecognition?: Maker };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** Turns speech into text with the browser's own recognition, where there is one. */
export function useSpeech(onText: (text: string) => void, onError: (message: string) => void) {
  const available = useSyncExternalStore(() => () => {}, () => Boolean(maker()), () => false);
  const [listening, setListening] = useState(false);
  const current = useRef<Recognition | null>(null);
  useEffect(() => () => current.current?.stop(), []);

  const stop = useCallback(() => current.current?.stop(), []);
  const start = () => {
    const Speech = maker();
    if (!Speech) return;
    const r = new Speech();
    r.lang = navigator.language;
    r.continuous = r.interimResults = true;
    r.onresult = (e) => onText(Array.from(e.results, (x) => x[0].transcript).join(''));
    r.onend = () => setListening(false);
    r.onerror = (e) => onError(e.error === 'not-allowed' ? 'The microphone is blocked for this page. You can type your answer.' : 'The microphone stopped. You can type your answer.');
    current.current = r;
    r.start();
    setListening(true);
  };
  return { available, listening, start, stop };
}
