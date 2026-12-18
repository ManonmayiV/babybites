'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { giggle, coo, pop } from '../lib-sounds';

type Sound = 'giggle' | 'coo' | 'pop';
interface Ctx { enabled: boolean; toggle: () => void; play: (s: Sound) => void }
const SoundCtx = createContext<Ctx>({ enabled: false, toggle: () => {}, play: () => {} });
export const useSound = () => useContext(SoundCtx);

export default function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => { setEnabled(localStorage.getItem('bb-sound') === 'on'); }, []);
  const play = useCallback((s: Sound) => {
    if (!enabled) return;
    ({ giggle, coo, pop })[s]();
  }, [enabled]);
  const toggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem('bb-sound', next ? 'on' : 'off');
    if (next) giggle(); // plays inside the click, which browsers require
  }, [enabled]);
  const value = useMemo(() => ({ enabled, toggle, play }), [enabled, toggle, play]);
  return <SoundCtx.Provider value={value}>{children}</SoundCtx.Provider>;
}
