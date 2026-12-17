import { useEffect, useRef, useState } from 'react';
import { speak } from '../audio.js';
import { useStore, act, dayKey } from '../store.js';

const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  learn: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8M8 11h6',
  practice: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11a1 1 0 1 0 1 1M21 3l-8 8M17 3h4v4',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  profile: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21a8.5 8.5 0 0 1 17 0',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  heart: 'M12 20.5s-8-4.6-8-10.6A4.4 4.4 0 0 1 8.4 5.5c1.6 0 2.8.8 3.6 2 .8-1.2 2-2 3.6-2A4.4 4.4 0 0 1 20 9.9c0 6-8 10.6-8 10.6z',
  check: 'M4.5 12.5l5 5 10-11',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6 6 18',
  flame: 'M12 22c4.4 0 7-2.9 7-6.6 0-4.3-3.2-6.4-4.4-10.4-2.6 1.6-3.4 4-3.4 5.6-1-.7-1.8-2-2-3.4C7.4 8.8 5 11.6 5 15.4 5 19.1 7.6 22 12 22z',
  mic: 'M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  pen: 'M15.5 4.5l4 4L8 20H4v-4zM13 7l4 4',
  quiz: 'M9.2 9a2.9 2.9 0 1 1 3.8 2.8c-.6.2-1 .8-1 1.5V14M12 18h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  refresh: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
  play: 'M8 5v14l11-7z',
  stop: 'M7 7h10v10H7z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
  book: 'M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z',
  bell: 'M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20.5a2 2 0 0 0 4 0',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  level: 'M4 20v-5M10 20V10M16 20V5M22 20H2',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21a8.5 8.5 0 0 1 17 0',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5h.01',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  repeat: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4',
  turtle: 'M4 15c0-4 3.6-7 8-7s8 3 8 7zM20 15h2M7 15v3M17 15v3M12 8V6',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
};

export function Icon({ name, size = 22, fill = false, stroke = 2, className, style }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}

export function Logo({ size = 'md', dark = false }) {
  return (
    <span className="logo">
      <span className={`logo-mark ${size === 'xl' ? 'xl' : ''}`}>汉</span>
      {size !== 'xl' && <span className="logo-text" style={dark ? { color: '#fff' } : null}>Hanzi<em>Go</em></span>}
    </span>
  );
}

export function TopBar({ title, onBack, right, backIcon = 'left' }) {
  return (
    <div className="top">
      {onBack && <button className="icon-btn" onClick={onBack} aria-label="Back"><Icon name={backIcon} /></button>}
      <h1>{title}</h1>
      {right}
    </div>
  );
}

export function Bar({ value, className = '' }) {
  return <div className={`bar ${className}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

export function Ring({ value, size = 92, stroke = 9, color = '#E9B949', track = 'rgba(255,255,255,.14)', children }) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value / 100))} style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <b>{children}</b>
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return <button className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}

export function Sheet({ onClose, children, center = false }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className={`overlay ${center ? 'center' : ''}`} onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {!center && <div className="grip" />}
        {children}
      </div>
    </div>
  );
}

// Plays Mandarin audio for a piece of text.
export function useSay() {
  const { state, toast } = useStore();
  return async (text, slow) => {
    if (!state.settings.audio) { toast({ title: 'Audio is off', text: 'Turn on pronunciation audio in Profile › Sound.' }); return; }
    const ok = await speak(text, { slow: slow ?? state.settings.slow });
    if (!ok) toast({ title: 'No Chinese voice found', text: 'Your device has no Mandarin text-to-speech voice. Try another browser or add a Chinese voice in system settings.', ms: 5000 });
  };
}

export function PlayButton({ text, size = 'lg', className = '', label = 'Listen' }) {
  const say = useSay();
  return (
    <button className={`play ${size === 'sm' ? 'sm' : ''} ${className}`} onClick={(e) => { e.stopPropagation(); say(text); }} aria-label={`${label}: ${text}`}>
      <Icon name="sound" size={size === 'sm' ? 20 : 26} />
    </button>
  );
}

export function FavButton({ id, className = 'icon-btn' }) {
  const { state, update, toast } = useStore();
  const on = state.favorites.includes(id);
  return (
    <button className={`${className} ${on ? 'on' : ''}`} aria-pressed={on} aria-label={on ? 'Remove from Favorites' : 'Save to Favorites'}
      onClick={(e) => { e.stopPropagation(); update((s) => act.toggleFav(s, id)); toast({ title: on ? 'Removed from Favorites' : 'Saved to Favorites', ms: 1600 }); }}>
      <Icon name="heart" fill={on} />
    </button>
  );
}

// Counts study time while a learning screen is open and the learner is active.
export function useStudyTime() {
  const { update } = useStore();
  const lastInput = useRef(Date.now());
  useEffect(() => {
    const mark = () => { lastInput.current = Date.now(); };
    const evs = ['pointerdown', 'keydown', 'touchstart'];
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastInput.current < 90000) update((s) => act.activity(s, 'sec', 10));
    }, 10000);
    return () => { clearInterval(t); evs.forEach((e) => window.removeEventListener(e, mark)); };
  }, [update]);
}

export const AVATARS = ['#304B70', '#45A879', '#E9B949', '#E66B6B', '#7A5CC4', '#2F8FB0'];
export function Avatar({ name, idx = 0, className = 'avatar' }) {
  return <div className={className} style={{ background: AVATARS[idx % AVATARS.length] }}>{(name || 'L').trim().charAt(0).toUpperCase()}</div>;
}

export function Confetti() {
  const [bits] = useState(() => Array.from({ length: 40 }, (_, i) => ({ l: Math.random() * 100, d: Math.random() * 0.6, c: ['#E9B949', '#45A879', '#304B70', '#E66B6B'][i % 4], s: 0.8 + Math.random() * 0.6 })));
  return <div className="confetti">{bits.map((b, i) => <i key={i} style={{ left: `${b.l}%`, background: b.c, animationDelay: `${b.d}s`, transform: `scale(${b.s})` }} />)}</div>;
}

export const capFirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const todayKey = dayKey;
