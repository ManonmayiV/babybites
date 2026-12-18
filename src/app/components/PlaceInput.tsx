'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { Place } from '../lib/types';

interface Props {
  label: string;
  placeholder: string;
  value: Place | null;
  onChange: (p: Place | null) => void;
}

/** Text box with place suggestions. The trip only counts a place once the user picks a suggestion. */
export default function PlaceInput({ label, placeholder, value, onChange }: Props) {
  const [text, setText] = useState(value?.label ?? '');
  const [items, setItems] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setText(value?.label ?? ''); }, [value]);

  useEffect(() => {
    const q = text.trim();
    if (q.length < 3 || q === value?.label) { setItems([]); setStatus('idle'); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setStatus('loading');
      try {
        const r = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, { signal: ctl.signal });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setItems(d.places ?? []); setActive(-1); setOpen(true); setStatus('idle');
      } catch (e) {
        if ((e as Error).name !== 'AbortError') { setItems([]); setStatus('error'); }
      }
    }, 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [text, value?.label]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pick = (p: Place) => { onChange(p); setText(p.label); setOpen(false); setItems([]); };

  return (
    <div ref={boxRef} className="relative">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
        <input
          type="text" role="combobox" aria-expanded={open && items.length > 0} aria-controls={listId} aria-autocomplete="list"
          autoComplete="off" placeholder={placeholder} value={text}
          onChange={e => { setText(e.target.value); if (value) onChange(null); }}
          onFocus={() => items.length && setOpen(true)}
          onKeyDown={e => {
            if (!open || !items.length) return;
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % items.length); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a <= 0 ? items.length - 1 : a - 1)); }
            else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items[active]); }
            else if (e.key === 'Escape') setOpen(false);
          }}
          className={`mt-1 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-brand-100 ${value ? 'border-emerald-400' : 'border-slate-200 focus:border-brand-500'}`}
        />
      </label>
      <p className="mt-1 h-4 text-xs text-slate-400" aria-live="polite">
        {value ? '✓ Location set' : status === 'loading' ? 'Searching…' : status === 'error' ? 'Place search is unavailable. Try again shortly.' : text.trim().length >= 3 ? 'Pick a place from the list' : ''}
      </p>
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-slate-200">
          {items.map((p, i) => (
            <li key={p.label} role="option" aria-selected={i === active}
              onMouseDown={e => { e.preventDefault(); pick(p); }}
              className={`cursor-pointer px-4 py-2.5 text-sm ${i === active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}>
              📍 {p.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
