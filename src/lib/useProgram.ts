import { useMemo } from 'react';
import { currentWeek, dayIndex, isoDate, mondayOf, useApp } from '../store/app';
import { phaseOfWeek, sessionForDay, type Session } from '../data/program';
import { build, totalSecs } from './timeline';

export function useProgram() {
  const { startWeek, startDate, log, settings, limits } = useApp();
  return useMemo(() => {
    const week = currentWeek(startWeek, startDate);
    const phase = phaseOfWeek(week);
    const today = dayIndex();
    const todaySession = sessionForDay(phase, today);
    const monday = mondayOf();
    const weekDates = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday + 'T12:00:00'); d.setDate(d.getDate() + i); return isoDate(d); });
    const doneOn = (date: string, id?: string) => log.some((l) => l.date === date && (!id || l.sessionId === id));
    const plannedThisWeek = phase.schedule.filter((c) => c && c !== 'flex').length;
    const doneThisWeek = weekDates.filter((d, i) => { const s = sessionForDay(phase, i); return s && phase.schedule[i] !== 'flex' && doneOn(d, s.id); }).length;
    const phaseWeeks = phase.weeks[1] - phase.weeks[0] + 1;
    const weekInPhase = week - phase.weeks[0] + 1;
    const phaseProgress = (weekInPhase - 1 + doneThisWeek / Math.max(1, plannedThisWeek)) / phaseWeeks;
    const opts = { inh: settings.inh, freq: settings.freq, limits, phase, week };
    const durationOf = (s: Session) => Math.round(totalSecs(build(s, opts).segs) / 60);
    return { week, phase, today, todaySession, weekDates, doneOn, plannedThisWeek, doneThisWeek, weekInPhase, phaseWeeks, phaseProgress, opts, durationOf };
  }, [startWeek, startDate, log, settings, limits]);
}
