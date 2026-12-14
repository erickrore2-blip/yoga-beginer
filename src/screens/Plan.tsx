import { useNavigate } from 'react-router-dom';
import { useProgram } from '../lib/useProgram';
import { Icon, PoseArt } from '../components/ui';
import { PHASES, DAY_NAMES, DAY_SHORT, sessionForDay, LIBRE, type Session } from '../data/program';
import { build, posesIn } from '../lib/timeline';

function thumbOf(s: Session, opts: Parameters<typeof build>[1]) {
  const skip = ['sentado-piernas-cruzadas', 'vaca', 'gato', 'nino', 'respiracion-abdominal', 'montana'];
  return posesIn(build(s, opts).segs).find((p) => !skip.includes(p)) ?? 'savasana';
}

export default function Plan() {
  const nav = useNavigate();
  const P = useProgram();
  return (
    <div className="screen">
      <h1 className="h1">Tu plan</h1>
      <div className="mut sm mt4">32 semanas · de principiante a avanzado</div>

      <div className="row mt16" style={{ gap: 5 }}>
        {PHASES.map((ph) => {
          const len = ph.weeks[1] - ph.weeks[0] + 1;
          const fill = P.week > ph.weeks[1] ? 1 : P.week < ph.weeks[0] ? 0 : (P.week - ph.weeks[0] + 0.5) / len;
          return <div key={ph.n} style={{ flex: len, height: 8, borderRadius: 4, background: `linear-gradient(90deg,var(--acc) ${fill * 100}%,var(--line) ${fill * 100}%)` }} />;
        })}
      </div>
      <div className="row mt4" style={{ gap: 5 }}>
        {PHASES.map((ph) => <div key={ph.n} className="xs" style={{ flex: ph.weeks[1] - ph.weeks[0] + 1, fontWeight: 700, color: ph.n === P.phase.n ? 'var(--acc)' : 'var(--dim)' }}>F{ph.n}</div>)}
      </div>

      <div className="card pad mt16">
        <div className="eyebrow">Fase {P.phase.n} · semana {P.week} de 32</div>
        <div className="h2 mt4">{P.phase.name}</div>
        <div className="mut sm mt4">{P.phase.focus} · {P.phase.minutes} por sesión</div>
        <div className="sm mt12" style={{ color: 'var(--lav)' }}>Para avanzar: <span className="mut">{P.phase.advance}</span></div>
      </div>

      <div className="between mt20">
        {P.weekDates.map((d, i) => {
          const s = sessionForDay(P.phase, i);
          const done = s ? P.doneOn(d, s.id) : P.doneOn(d);
          const today = i === P.today;
          return (
            <div key={d} style={{ textAlign: 'center' }}>
              <div className="xs" style={{ fontWeight: 700, color: today ? 'var(--acc)' : 'var(--mut)' }}>{DAY_SHORT[i]}</div>
              <div style={{ marginTop: 6, width: 40, height: 40, borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: 650, fontSize: 14,
                background: done ? 'var(--ok)' : 'var(--s2)', color: done ? '#06301f' : s ? 'var(--ink)' : 'var(--dim)', border: today && !done ? '2px solid var(--acc)' : '2px solid transparent' }}>
                {done ? <Icon.check width={16} /> : Number(d.slice(8))}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="h2 mt24">Esta semana</h2>
      <div className="stack gap8 mt12">
        {P.weekDates.map((d, i) => {
          const s = sessionForDay(P.phase, i);
          if (!s) return (
            <div key={d} className="list-item" style={{ opacity: 0.55 }}>
              <div className="thumb"><Icon.moon width={26} className="dim" /></div>
              <div style={{ flex: 1 }}><div className="h3">Descanso</div><div className="mut sm">{DAY_NAMES[i]}</div></div>
            </div>
          );
          const done = P.doneOn(d, s.id);
          const today = i === P.today;
          return (
            <button key={d} className="list-item" style={{ borderColor: today ? 'var(--acc)' : undefined }} onClick={() => nav(`/sesion/${s.id}`)}>
              <div className="thumb"><PoseArt id={thumbOf(s, P.opts)} /></div>
              <div style={{ flex: 1 }}>
                <div className="h3">{s.code.length === 1 ? `${s.code} · ` : ''}{s.name}</div>
                <div className="sm" style={{ color: today ? 'var(--acc)' : 'var(--mut)' }}>{P.durationOf(s)} min · {today ? 'Hoy' : DAY_NAMES[i]}</div>
              </div>
              {done ? <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--ok)', display: 'grid', placeItems: 'center', color: '#06301f' }}><Icon.check width={14} /></span>
                : <span style={{ width: 30, height: 30, borderRadius: '50%', background: today ? 'var(--acc)' : 'var(--s3)', display: 'grid', placeItems: 'center', color: today ? 'var(--acc-ink)' : 'var(--mut)' }}><Icon.play width={12} /></span>}
            </button>
          );
        })}
      </div>

      <h2 className="h2 mt32">Sesiones libres</h2>
      <p className="mut sm mt4">Úsalas cuando quieras, además de tu plan.</p>
      <div className="stack gap8 mt12">
        {LIBRE.map((s) => (
          <button key={s.id} className="list-item" onClick={() => nav(`/sesion/${s.id}`)}>
            <div className="thumb"><PoseArt id={thumbOf(s, P.opts)} /></div>
            <div style={{ flex: 1 }}><div className="h3">{s.name}</div><div className="mut sm">{P.durationOf(s)} min · {s.focus}</div></div>
            <Icon.chev width={18} className="dim" />
          </button>
        ))}
      </div>
    </div>
  );
}
