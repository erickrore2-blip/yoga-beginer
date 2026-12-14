import { useState } from 'react';
import { useApp, isoDate, mondayOf, streak } from '../store/app';
import { FLEX_TESTS } from '../data/program';
import { getSession } from '../lib/sessions';
import { useProgram } from '../lib/useProgram';
import { Icon } from '../components/ui';

const FEEL = { comoda: 'Cómoda', justa: 'Justa', dificil: 'Muy difícil' } as const;

export default function Progress() {
  const { log, tests, addTest } = useApp();
  const P = useProgram();
  const [form, setForm] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const mins = Math.round(log.reduce((a, l) => a + l.secs, 0) / 60);

  const weeks = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(mondayOf() + 'T12:00:00');
    d.setDate(d.getDate() - (7 - i) * 7);
    const start = isoDate(d);
    const e = new Date(d); e.setDate(e.getDate() + 6);
    const end = isoDate(e);
    const m = log.filter((l) => l.date >= start && l.date <= end).reduce((a, l) => a + l.secs, 0) / 60;
    return { label: `${d.getDate()}/${d.getMonth() + 1}`, m };
  });
  const max = Math.max(30, ...weeks.map((w) => w.m));
  const testWeek = [3, 6, 9, 12, 20, 32].includes(P.week);

  const save = () => {
    const values: Record<string, number | null> = {};
    FLEX_TESTS.forEach((t) => { const v = form[t.id]; values[t.id] = v === undefined || v === '' ? null : Number(v); });
    addTest({ date: isoDate(), values });
    setForm({}); setOpen(false);
  };

  return (
    <div className="screen">
      <h1 className="h1">Progreso</h1>
      <div className="row mt16" style={{ gap: 8 }}>
        <div className="card pad" style={{ flex: 1, padding: 14 }}><Icon.flame width={18} style={{ color: 'var(--acc)' }} /><div className="h2 mt4">{streak(log)}</div><div className="mut xs">días seguidos</div></div>
        <div className="card pad" style={{ flex: 1, padding: 14 }}><Icon.clock width={18} style={{ color: 'var(--lav)' }} /><div className="h2 mt4">{mins}</div><div className="mut xs">minutos</div></div>
        <div className="card pad" style={{ flex: 1, padding: 14 }}><Icon.check width={18} style={{ color: 'var(--ok)' }} /><div className="h2 mt4">{log.length}</div><div className="mut xs">sesiones</div></div>
      </div>

      <div className="card pad mt16">
        <div className="between"><div className="h3">Minutos por semana</div><span className="xs mut">Últimas 8</span></div>
        <div className="bars mt16">
          {weeks.map((w, i) => (
            <div key={i}>
              <span className="xs" style={{ color: 'var(--mut)', fontVariantNumeric: 'tabular-nums' }}>{w.m ? Math.round(w.m) : ''}</span>
              <b style={{ height: `${(w.m / max) * 80}%`, opacity: i === 7 ? 1 : 0.65 }} />
              <span className="xs dim">{w.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card pad mt16" style={{ borderColor: testWeek ? 'var(--acc)' : undefined }}>
        <div className="between">
          <div><div className="h3">Pruebas de flexibilidad</div><div className="mut xs">Al final de las semanas 3, 6, 9, 12, 20 y 32</div></div>
          <button className="btn sm" onClick={() => setOpen(!open)}>{open ? 'Cerrar' : 'Medir hoy'}</button>
        </div>
        {testWeek && !open && <p className="sm mt8" style={{ color: 'var(--acc)' }}>Esta semana toca medir tu avance.</p>}
        {open && (
          <div className="stack gap12 mt16">
            <p className="mut xs">Siempre después de calentar. Deja vacío lo que no midas.</p>
            {FLEX_TESTS.map((t) => (
              <label key={t.id} className="field">{t.name}{t.unit ? ` (${t.unit})` : ''}
                <input className="input" inputMode="decimal" type="number" value={form[t.id] ?? ''} onChange={(e) => setForm({ ...form, [t.id]: e.target.value })} placeholder={t.hint} />
              </label>
            ))}
            <button className="btn block" onClick={save}>Guardar medición</button>
          </div>
        )}
        {tests.length > 0 && (
          <div className="scroll-x mt16">
            <table className="table">
              <thead><tr><th>Prueba</th>{tests.map((t) => <th key={t.date}>{t.date.slice(8)}/{t.date.slice(5, 7)}</th>)}</tr></thead>
              <tbody>
                {FLEX_TESTS.map((ft) => (
                  <tr key={ft.id}><td>{ft.name}</td>{tests.map((t) => <td key={t.date}>{t.values[ft.id] ?? '–'}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <h2 className="h2 mt24">Historial</h2>
      {log.length === 0 && <p className="mut sm mt8">Aquí aparecerán tus sesiones terminadas.</p>}
      <div className="stack gap8 mt12">
        {[...log].reverse().slice(0, 40).map((l) => (
          <div key={l.id} className="list-item" style={{ padding: '12px 14px' }}>
            <div style={{ flex: 1 }}>
              <div className="h3" style={{ fontSize: 15 }}>{getSession(l.sessionId)?.name ?? 'Sesión'}</div>
              <div className="mut xs">{new Date(l.date + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })} · semana {l.week} · {Math.max(1, Math.round(l.secs / 60))} min</div>
            </div>
            {l.feel && <span className="badge" style={{ color: l.feel === 'dificil' ? 'var(--warn)' : l.feel === 'comoda' ? 'var(--ok)' : 'var(--lav)' }}>{FEEL[l.feel]}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
