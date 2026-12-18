'use client';
import { useSound } from './SoundProvider';

export type Mood = 'happy' | 'sleepy' | 'bottle';
const TONES: Record<string, { skin: string; blush: string }> = {
  light: { skin: '#ffdcc0', blush: '#ff9fa8' },
  tan: { skin: '#e9b48b', blush: '#f0877f' },
  brown: { skin: '#b97f55', blush: '#e0716b' },
  deep: { skin: '#8a5a3c', blush: '#c9605a' },
};

export function BabyArt({ tone = 'light', hair = '#5b3a29', mood = 'happy', onesie = '#ffb4a2', size = 120 }:
  { tone?: keyof typeof TONES; hair?: string; mood?: Mood; onesie?: string; size?: number }) {
  const { skin, blush } = TONES[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-hidden>
      <path d="M26 120 Q28 88 60 86 Q92 88 94 120Z" fill={onesie} />
      <path d="M50 88 Q60 98 70 88" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <circle cx="21" cy="58" r="9" fill={skin} /><circle cx="99" cy="58" r="9" fill={skin} />
      <circle cx="60" cy="56" r="40" fill={skin} />
      <path d="M52 19 Q60 6 68 19 Q60 14 52 19Z" fill={hair} />
      <path d="M44 24 Q60 12 76 24" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" opacity=".85" />
      {mood === 'sleepy' ? (
        <g stroke="#3a2a22" strokeWidth="3.5" strokeLinecap="round" fill="none"><path d="M38 56 Q45 62 52 56" /><path d="M68 56 Q75 62 82 56" /></g>
      ) : (
        <g><circle cx="45" cy="55" r="7" fill="#2b2118" /><circle cx="75" cy="55" r="7" fill="#2b2118" />
          <circle cx="47.5" cy="52.5" r="2.6" fill="#fff" /><circle cx="77.5" cy="52.5" r="2.6" fill="#fff" /></g>
      )}
      <circle cx="35" cy="70" r="7" fill={blush} opacity=".55" /><circle cx="85" cy="70" r="7" fill={blush} opacity=".55" />
      {mood === 'bottle' ? (
        <g><ellipse cx="60" cy="74" rx="6" ry="5" fill="#fff" /><rect x="50" y="86" width="20" height="26" rx="6" fill="#bfe6f5" stroke="#6bb6d6" strokeWidth="2" transform="rotate(-18 60 99)" /></g>
      ) : (
        <path d="M50 72 Q60 83 70 72" fill="#c4565f" stroke="#8c2f3a" strokeWidth="2" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** A baby you can tap for a giggle (when sounds are on). */
export default function BabyFace({ label, delay = 0, ...art }: React.ComponentProps<typeof BabyArt> & { label: string; delay?: number }) {
  const { play, enabled } = useSound();
  return (
    <button type="button" onClick={() => play('giggle')} aria-label={`${label}${enabled ? ': tap to hear a giggle' : ''}`}
      className="baby-bob rounded-full transition hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
      style={{ animationDelay: `${delay}ms` }}>
      <BabyArt {...art} />
    </button>
  );
}
