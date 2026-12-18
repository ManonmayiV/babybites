'use client';
import { useSound } from './SoundProvider';

export default function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <button type="button" onClick={toggle} aria-pressed={enabled}
      aria-label={enabled ? 'Turn baby sounds off' : 'Turn baby sounds on'}
      className={`rounded-full px-3 py-2 text-sm font-semibold ring-1 transition ${enabled ? 'bg-brand-50 text-brand-700 ring-brand-500' : 'bg-white text-slate-600 ring-slate-200 hover:ring-slate-300'}`}>
      {enabled ? '🔊 Sounds on' : '🔇 Sounds off'}
    </button>
  );
}
