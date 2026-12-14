import { POSE } from '../data/poses';
import { LIMITS, WARMUP, cooldown, type Phase, type Session, type Step } from '../data/program';
import type { Fx } from './audio';

export type SegKind = 'prep' | 'in' | 'out' | 'hold' | 'hold2' | 'free' | 'kap' | 'rest';
export interface Ev { at: number; fx?: Fx; d?: number; say?: string }
export interface Group { pose: string; side: 'der' | 'izq' | null; title: string; sub: string; cue: string; total: number; n?: number; phaseCount?: boolean }
export interface Seg { k: SegKind; dur: number; g: Group; off: number; bi?: number; label?: string; ev: Ev[]; item: number }

export interface BuildOpts { inh: number; freq: 'breath' | '5' | '10' | 'end'; limits: string[]; phase: Phase; week: number }

const LBL: Record<SegKind, string> = { prep: 'Prepárate', in: 'Inhala', out: 'Exhala', hold: 'Retén', hold2: 'Retén vacío', free: 'Respira', kap: 'Exhala fuerte', rest: 'Respira normal' };
export const segLabel = (s: Seg) => s.label ?? LBL[s.k];

const TECHS: Record<string, { name: string; cycle: [SegKind, number, string?][]; say: string }> = {
  abdominal: { name: 'Respiración abdominal', say: 'Respiración abdominal. Inhala cuatro, exhala seis.', cycle: [['in', 4], ['out', 6]] },
  ujjayi: { name: 'Respiración ujjayi', say: 'Respiración ujjayi. Cierra un poco la garganta, como el sonido del mar.', cycle: [['in', 4], ['out', 6]] },
  cuadrada: { name: 'Respiración cuadrada', say: 'Respiración cuadrada. Inhala, retén, exhala, retén.', cycle: [['in', 4], ['hold', 4], ['out', 4], ['hold2', 4]] },
  retencion: { name: 'Respiración con retención', say: 'Respiración con retención.', cycle: [['in', 4], ['hold', 4], ['out', 6]] },
  alterna: { name: 'Respiración alterna', say: 'Respiración alterna. Tapa la fosa derecha e inhala por la izquierda.', cycle: [['in', 4, 'Inhala por la izquierda'], ['out', 6, 'Exhala por la derecha'], ['in', 4, 'Inhala por la derecha'], ['out', 6, 'Exhala por la izquierda']] },
};

function skipSet(limits: string[]) {
  const s = new Set<string>();
  LIMITS.filter((l) => limits.includes(l.id)).forEach((l) => l.skip.forEach((p) => s.add(p)));
  return s;
}

export function holdFor(step: Step, o: BuildOpts) {
  const wk = Math.max(0, Math.min(o.phase.holds.length - 1, o.week - o.phase.weeks[0]));
  const breaths = step.breaths ?? o.phase.holds[wk];
  const secs = step.secs ?? (step.stretch ? o.phase.stretch : undefined);
  return { breaths, secs };
}

export function build(session: Session, o: BuildOpts): { segs: Seg[]; skipped: string[] } {
  const segs: Seg[] = [];
  const skip = skipSet(o.limits);
  const skipped: string[] = [];
  let item = -1;
  const inh = o.inh, exh = o.inh + 1, br = inh + exh;

  const prep = (pose: string, side: Group['side'], text: string, fx: Fx) => {
    item++;
    const p = POSE[pose];
    const g: Group = { pose, side, title: p?.name ?? pose, sub: side === 'der' ? 'Lado derecho' : side === 'izq' ? 'Lado izquierdo' : '', cue: p?.cue ?? '', total: 5 };
    segs.push({ k: 'prep', dur: 5, g, off: 0, ev: [{ at: 0, fx }, { at: 0, say: text }], item });
  };

  const holdBreaths = (pose: string, side: Group['side'], n: number, end: Fx | null) => {
    const p = POSE[pose];
    const T = n * br;
    const g: Group = { pose, side, title: p?.name ?? pose, sub: side === 'der' ? 'Lado derecho' : side === 'izq' ? 'Lado izquierdo' : '', cue: p?.cue ?? '', total: T, n };
    const mine: Seg[] = [];
    for (let b = 0; b < n; b++) {
      mine.push({ k: 'in', dur: inh, g, off: b * br, bi: b, ev: [], item });
      mine.push({ k: 'out', dur: exh, g, off: b * br + inh, bi: b, ev: [], item });
    }
    let ts: number[] = [];
    if (o.freq === 'breath') for (let b = 1; b < n; b++) ts.push(b * br);
    else if (o.freq !== 'end') for (let t = +o.freq; t < T; t += +o.freq) ts.push(t);
    const ev: { t: number; fx: Fx }[] = [{ t: 0, fx: 'campana' }, ...ts.filter((t) => t < T - 3.4).map((t) => ({ t, fx: 'tin' as Fx }))];
    if (T >= 8) ev.push({ t: T - 3, fx: 'tin' }, { t: T - 2, fx: 'tin' }, { t: T - 1, fx: 'tin' });
    if (end) ev.push({ t: T, fx: end });
    place(mine, ev);
    segs.push(...mine);
  };

  const holdSecs = (pose: string, side: Group['side'], T: number, end: Fx | null, startFx: Fx = 'campana', minuteBell = false) => {
    const p = POSE[pose];
    const g: Group = { pose, side, title: p?.name ?? pose, sub: side === 'der' ? 'Lado derecho' : side === 'izq' ? 'Lado izquierdo' : '', cue: p?.cue ?? '', total: T };
    const seg: Seg = { k: 'free', dur: T, g, off: 0, ev: [], item };
    let ts: number[] = [];
    if (o.freq === 'breath') for (let t = br; t < T; t += br) ts.push(t);
    else if (o.freq !== 'end') for (let t = +o.freq; t < T; t += +o.freq) ts.push(t);
    if (T > 120) ts = ts.filter((t) => Math.round(t) % 30 < br); // en posturas largas, tin cada ~30 s
    const ev: { t: number; fx: Fx }[] = [{ t: 0, fx: startFx }, ...ts.filter((t) => t < T - 3.4).map((t) => ({ t, fx: 'tin' as Fx }))];
    if (minuteBell && T > 90) ev.push({ t: T - 60, fx: 'campana' });
    if (T >= 8) ev.push({ t: T - 3, fx: 'tin' }, { t: T - 2, fx: 'tin' }, { t: T - 1, fx: 'tin' });
    if (end) ev.push({ t: T, fx: end });
    place([seg], ev);
    segs.push(seg);
  };

  const place = (mine: Seg[], ev: { t: number; fx: Fx }[]) => {
    for (const x of ev) {
      const sg = mine.find((s) => x.t >= s.off && x.t < s.off + s.dur) ?? mine[mine.length - 1];
      sg.ev.push({ at: x.t - sg.off, fx: x.fx });
    }
    mine.forEach((s) => s.ev.sort((a, b) => a.at - b.at));
  };

  const breathing = (tech: string, secs: number) => {
    if (tech === 'kapalabhati') {
      if (skip.has('kapalabhati') || o.limits.includes('presion') || o.limits.includes('embarazo')) { breathing('abdominal', secs); return; }
      prep('sentado-piernas-cruzadas', null, 'Kapalabhati. Exhalaciones cortas y fuertes por la nariz.', 'tin');
      const rounds = Math.max(2, Math.round(secs / 60));
      for (let r = 0; r < rounds; r++) {
        const g: Group = { pose: 'sentado-piernas-cruzadas', side: null, title: 'Kapalabhati', sub: `Ronda ${r + 1} de ${rounds}`, cue: 'Contrae el abdomen en cada exhalación; la inhalación es pasiva.', total: 20, n: 20 };
        for (let i = 0; i < 20; i++) segs.push({ k: 'kap', dur: 1, g, off: i, bi: i, ev: [{ at: 0, fx: 'tic' }], item });
        if (r < rounds - 1) {
          const gr: Group = { ...g, sub: 'Descanso', total: 30, n: undefined };
          segs.push({ k: 'rest', dur: 30, g: gr, off: 0, ev: [{ at: 0, fx: 'campana' }, { at: 0, say: 'Respira normal' }], item });
        }
      }
      return;
    }
    const t = TECHS[tech] ?? TECHS.abdominal;
    const pose = tech === 'alterna' ? 'respiracion-alterna' : tech === 'abdominal' ? 'respiracion-abdominal' : 'sentado-piernas-cruzadas';
    prep(pose, null, t.say, 'tin');
    const cycleLen = t.cycle.reduce((a, c) => a + c[1], 0);
    const n = Math.max(3, Math.round(secs / cycleLen));
    const g: Group = { pose, side: null, title: t.name, sub: t.cycle.map((c) => c[1]).join(' · '), cue: POSE[pose]?.cue ?? '', total: n * cycleLen, n, phaseCount: true };
    let off = 0;
    for (let r = 0; r < n; r++) {
      for (const [k, d, label] of t.cycle) {
        const ev: Ev[] = [];
        if (k === 'in') ev.push({ at: 0, fx: 'sube', d });
        if (k === 'out') { ev.push({ at: 0, fx: 'baja', d }); if (tech === 'alterna') ev.push({ at: 0, fx: 'agudo' }); }
        if (k === 'hold' || k === 'hold2') ev.push({ at: 0, fx: 'tintin' });
        segs.push({ k, dur: d, g, off, bi: r, label, ev, item });
        off += d;
      }
    }
  };

  const runStep = (step: Step, lastStep: boolean) => {
    const reps = step.reps ?? 1;
    if (step.flow) {
      const items = step.flow.filter((f) => { if (skip.has(f.p)) { skipped.push(f.p); return false; } return true; });
      if (!items.length) return;
      const sides: Group['side'][] = step.sides ? ['der', 'izq'] : [null];
      for (let r = 0; r < reps; r++) {
        for (const side of sides) {
          const first = items[0];
          prep(first.p, side, `${step.label}${reps > 1 ? `, ronda ${r + 1}` : ''}${side === 'izq' ? ', lado izquierdo' : side === 'der' ? ', lado derecho' : ''}`, r === 0 && side !== 'izq' ? 'tin' : side === 'izq' ? 'doble' : 'tin');
          items.forEach((f, i) => {
            if (i > 0) item++;
            const p = POSE[f.p];
            const sub = `${step.label}${reps > 1 ? ` · ${r + 1}/${reps}` : ''}`;
            if (typeof f.b === 'number') {
              holdBreaths(f.p, side, f.b, null);
              segs[segs.length - 1].g.sub = sub;
            } else {
              const d = f.b === 'in' ? inh : exh;
              const g: Group = { pose: f.p, side, title: p?.name ?? f.p, sub, cue: p?.cue ?? '', total: d };
              segs.push({ k: f.b, dur: d, g, off: 0, ev: [{ at: 0, fx: f.b === 'in' ? 'sube' : 'baja', d }], item });
            }
          });
        }
      }
      return;
    }
    const pose = step.pose!;
    if (skip.has(pose)) { skipped.push(pose); return; }
    const { breaths, secs } = holdFor(step, o);
    const sides: Group['side'][] = step.sides ? ['der', 'izq'] : [null];
    const name = POSE[pose]?.name ?? pose;
    for (let r = 0; r < reps; r++) {
      sides.forEach((side, j) => {
        const lastOne = lastStep && r === reps - 1 && j === sides.length - 1;
        const text = j ? `Cambia de lado. ${name}, lado izquierdo` : `${name}${side ? ', lado derecho' : ''}${reps > 1 ? `. Repetición ${r + 1}` : ''}`;
        prep(pose, side, text, j ? 'doble' : 'tin');
        const end: Fx | null = lastOne ? 'cuenco' : j < sides.length - 1 ? null : 'larga';
        if (secs) holdSecs(pose, side, secs, end, session.kind === 'libre' ? 'cuenco' : 'campana', session.kind === 'libre');
        else holdBreaths(pose, side, breaths, end);
        if (session.kind === 'libre' && lastOne) { const s = segs[segs.length - 1]; s.ev = s.ev.map((e) => (e.fx === 'cuenco' && e.at === s.dur ? { ...e, fx: 'tres' } : e)); }
      });
    }
  };

  if (session.kind === 'respiracion') {
    const tech = session.breathTech ?? 'abdominal';
    breathing(tech, tech === 'kapalabhati' ? 180 : 300);
    const last = segs[segs.length - 1];
    last.ev.push({ at: last.dur, fx: 'cuenco' });
    return { segs, skipped };
  }

  const steps: Step[] = [
    ...(session.warmup ? WARMUP : []),
    ...session.steps,
    ...(session.cooldown ? cooldown(o.phase.savasana) : []),
  ];
  if (session.kind === 'activa') breathing(o.phase.breath.tech, Math.min(o.phase.breath.secs, 180));
  steps.forEach((st, i) => runStep(st, i === steps.length - 1));
  return { segs, skipped: [...new Set(skipped)] };
}

export const totalSecs = (segs: Seg[]) => segs.reduce((a, s) => a + s.dur, 0);
export const fmt = (s: number) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const posesIn = (segs: Seg[]) => {
  const seen: string[] = [];
  segs.forEach((s) => { if (s.k !== 'prep' && !seen.includes(s.g.pose)) seen.push(s.g.pose); });
  return seen;
};
