import { NavLink } from 'react-router-dom';
import type { ReactNode, SVGProps } from 'react';
import { poseImg } from '../data/poses';

type P = SVGProps<SVGSVGElement>;
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
export const Icon = {
  home: (p: P) => <svg {...base} {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>,
  plan: (p: P) => <svg {...base} {...p}><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>,
  grid: (p: P) => <svg {...base} {...p}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>,
  chart: (p: P) => <svg {...base} {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>,
  gear: (p: P) => <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>,
  play: (p: P) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M7 4.5v15l12.5-7.5z" /></svg>,
  pause: (p: P) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M6.5 5h3.8v14H6.5zM13.7 5h3.8v14h-3.8z" /></svg>,
  next: (p: P) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>,
  prev: (p: P) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>,
  close: (p: P) => <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  back: (p: P) => <svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>,
  chev: (p: P) => <svg {...base} {...p}><path d="M9 5l7 7-7 7" /></svg>,
  sound: (p: P) => <svg {...base} {...p}><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>,
  search: (p: P) => <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>,
  check: (p: P) => <svg {...base} strokeWidth={3} {...p}><path d="M5 12l5 5 9-10" /></svg>,
  heart: (p: P) => <svg {...base} {...p}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>,
  flame: (p: P) => <svg {...base} {...p}><path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z" /></svg>,
  clock: (p: P) => <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  wind: (p: P) => <svg {...base} {...p}><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8" /></svg>,
  moon: (p: P) => <svg {...base} {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>,
  lotus: (p: P) => <svg {...base} {...p}><path d="M12 20c-5 0-9-3-9-6 3 0 6 1 9 4 3-3 6-4 9-4 0 3-4 6-9 6zM12 18c-2-2-3-5-3-8 0-2 1-4 3-6 2 2 3 4 3 6 0 3-1 6-3 8z" /></svg>,
  lock: (p: P) => <svg {...base} {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  wave: (p: P) => <svg viewBox="0 0 28 20" fill="currentColor" {...p}><rect x="0" y="8" width="3" height="4" rx="1.5" /><rect x="5" y="5" width="3" height="10" rx="1.5" /><rect x="10" y="2" width="3" height="16" rx="1.5" /><rect x="15" y="6" width="3" height="8" rx="1.5" /><rect x="20" y="4" width="3" height="12" rx="1.5" /><rect x="25" y="8" width="3" height="4" rx="1.5" /></svg>,
};

export function TabBar() {
  const tabs = [
    { to: '/', label: 'Inicio', icon: Icon.home },
    { to: '/plan', label: 'Plan', icon: Icon.plan },
    { to: '/posturas', label: 'Posturas', icon: Icon.grid },
    { to: '/progreso', label: 'Progreso', icon: Icon.chart },
    { to: '/ajustes', label: 'Ajustes', icon: Icon.gear },
  ];
  return (
    <nav className="tabbar" aria-label="Navegación principal">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'}>
          <t.icon aria-hidden />
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function PoseArt({ id, mirror, className, style }: { id: string; mirror?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <img
      src={poseImg(id)}
      alt=""
      loading="lazy"
      decoding="async"
      className={className}
      style={{ ...style, transform: mirror ? 'scaleX(-1)' : undefined }}
    />
  );
}

export function Ring({ value, size = 64, stroke = 7, children, color = 'var(--acc)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} />;
}

export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="between" style={{ marginBottom: 16 }}>
      {onBack ? <button className="icon-btn" onClick={onBack} aria-label="Regresar"><Icon.back width={20} /></button> : <span style={{ width: 44 }} />}
      <div className="h3" style={{ textAlign: 'center', flex: 1 }}>{title}</div>
      {right ?? <span style={{ width: 44 }} />}
    </div>
  );
}
