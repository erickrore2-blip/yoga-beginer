import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ambient } from '../lib/audio';
import { TOTAL_WEEKS } from '../data/program';

export type Feel = 'comoda' | 'justa' | 'dificil';
export interface LogEntry { id: string; date: string; sessionId: string; week: number; secs: number; feel?: Feel }
export interface TestEntry { date: string; values: Record<string, number | null> }
export interface Settings {
  inh: number;
  freq: 'breath' | '5' | '10' | 'end';
  voice: boolean;
  vibrate: boolean;
  ambient: Ambient;
  ambVol: number;
  fxVol: number;
}

interface State {
  onboarded: boolean;
  name: string;
  limits: string[];
  startWeek: number;
  startDate: string; // lunes de la semana de inicio (YYYY-MM-DD)
  settings: Settings;
  log: LogEntry[];
  tests: TestEntry[];
  favorites: string[];
  finishOnboarding: (name: string, week: number, limits: string[]) => void;
  setWeek: (week: number) => void;
  setLimits: (l: string[]) => void;
  setName: (n: string) => void;
  setSettings: (s: Partial<Settings>) => void;
  addLog: (e: LogEntry) => void;
  setFeel: (id: string, feel: Feel) => void;
  addTest: (t: TestEntry) => void;
  toggleFav: (id: string) => void;
  reset: () => void;
}

export const isoDate = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const mondayOf = (d = new Date()) => {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return isoDate(x);
};
export const dayIndex = (d = new Date()) => (d.getDay() + 6) % 7;

const DEFAULTS = {
  onboarded: false,
  name: '',
  limits: [] as string[],
  startWeek: 1,
  startDate: mondayOf(),
  settings: { inh: 3, freq: 'breath', voice: true, vibrate: true, ambient: 'cuencos-lluvia', ambVol: 0.45, fxVol: 0.8 } as Settings,
  log: [] as LogEntry[],
  tests: [] as TestEntry[],
  favorites: [] as string[],
};

export const useApp = create<State>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      finishOnboarding: (name, week, limits) => set({ onboarded: true, name, startWeek: week, startDate: mondayOf(), limits }),
      setWeek: (week) => set({ startWeek: Math.max(1, Math.min(TOTAL_WEEKS, week)), startDate: mondayOf() }),
      setLimits: (limits) => set({ limits }),
      setName: (name) => set({ name }),
      setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      addLog: (e) => set((st) => ({ log: [...st.log, e] })),
      setFeel: (id, feel) => set((st) => ({ log: st.log.map((l) => (l.id === id ? { ...l, feel } : l)) })),
      addTest: (t) => set((st) => ({ tests: [...st.tests.filter((x) => x.date !== t.date), t].sort((a, b) => a.date.localeCompare(b.date)) })),
      toggleFav: (id) => set((st) => ({ favorites: st.favorites.includes(id) ? st.favorites.filter((f) => f !== id) : [...st.favorites, id] })),
      reset: () => set({ ...DEFAULTS, startDate: mondayOf() }),
    }),
    { name: 'respira-yoga', version: 1 },
  ),
);

/** Semana actual del programa (1–32) según la fecha de inicio. */
export function currentWeek(startWeek: number, startDate: string, now = new Date()) {
  const start = new Date(startDate + 'T00:00:00');
  const diff = Math.floor((new Date(mondayOf(now) + 'T00:00:00').getTime() - start.getTime()) / (7 * 864e5));
  return Math.max(1, Math.min(TOTAL_WEEKS, startWeek + Math.max(0, diff)));
}

export function streak(log: LogEntry[], now = new Date()) {
  const days = new Set(log.map((l) => l.date));
  let n = 0;
  const d = new Date(now);
  if (!days.has(isoDate(d))) d.setDate(d.getDate() - 1);
  while (days.has(isoDate(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
