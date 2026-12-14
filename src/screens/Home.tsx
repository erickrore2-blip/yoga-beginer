import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useApp, streak } from '../store/app';
import { useProgram } from '../lib/useProgram';
import { Icon, PoseArt, Ring } from '../components/ui';
import { HIPS, MEDITATIONS, BREATH_SESSIONS, RESTORE, FULLBODY, type Session } from '../data/program';
import { build, posesIn } from '../lib/timeline';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
const longDate = () => { const t = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };

export default function Home() {
  const nav = useNavigate();
  const { name, log } = useApp();
  const P = useProgram();
  const s = P.todaySession;
  const done = s ? P.doneOn(P.weekDates[P.today], s.id) : false;
  const mins = Math.round(log.reduce((a, l) => a + l.secs, 0) / 60);
  const hero = s ? posesIn(build(s, P.opts).segs).find((p) => !['sentado-piernas-cruzadas', 'vaca', 'gato', 'nino', 'respiracion-abdominal'].includes(p)) ?? 'montana' : 'savasana';
  const quick: { s: Session; icon: keyof typeof Icon; label: string }[] = [
    { s: BREATH_SESSIONS[0], icon: 'wind', label: 'Respirar 5 min' },
    { s: HIPS, icon: 'lotus', label: 'Abrir caderas' },
    { s: MEDITATIONS[0], icon: 'moon', label: 'Meditar' },
    { s: FULLBODY, icon: 'clock', label: 'Estirar 15 min' },
    { s: RESTORE, icon: 'heart', label: 'Descanso' },
  ];

  return (
    <div className="screen" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="glow" style={{ width: 280, height: 280, background: 'var(--lav2)', top: -110, right: -110, opacity: 0.5 }} />
      <div style={{ position: 'relative' }}>
        <div className="mut sm">{longDate()}</div>
        <h1 className="h1 mt4">{greeting()}{name ? `, ${name}` : ''}</h1>

        <Link to="/plan" className="card pad row mt20" style={{ gap: 16 }}>
          <Ring value={P.phaseProgress} size={64}><span style={{ fontWeight: 750, fontSize: 15 }}>{Math.round(P.phaseProgress * 100)}%</span></Ring>
          <div style={{ flex: 1 }}>
            <div className="h3">Fase {P.phase.n} · {P.phase.name}</div>
            <div className="mut sm">Semana {P.weekInPhase} de {P.phaseWeeks} · {P.doneThisWeek} de {P.plannedThisWeek} sesiones</div>
          </div>
          <Icon.chev width={18} className="dim" />
        </Link>

        <div className="between mt24"><h2 className="h2">Tu sesión de hoy</h2><Link to="/plan" className="sm" style={{ color: 'var(--lav)' }}>Ver plan</Link></div>
        {s ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card mt12" style={{ overflow: 'hidden', background: 'linear-gradient(160deg,#241e47,#15122a 70%)' }}>
            <div style={{ height: 210, display: 'grid', placeItems: 'center', position: 'relative' }}>
              <div className="glow" style={{ width: 170, height: 170, background: 'var(--acc)', opacity: 0.16 }} />
              <PoseArt id={hero} style={{ height: 196, position: 'relative', objectFit: 'contain' }} />
            </div>
            <div style={{ padding: '4px 20px 20px' }}>
              <div className="eyebrow">{s.code === 'Flex' ? 'Flexibilidad' : s.kind === 'caderas' ? 'Sesión libre' : `Sesión ${s.code}`}</div>
              <div className="h2 mt4">{s.name}</div>
              <div className="mut sm mt4">{P.durationOf(s)} min · {s.focus}</div>
              <button className="btn block mt16" onClick={() => nav(`/sesion/${s.id}`)}>
                {done ? <><Icon.check width={18} /> Hecha · repetir</> : <><Icon.play width={16} /> Empezar</>}
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="card pad mt12">
            <div className="h3">Hoy es día de descanso</div>
            <p className="mut sm mt4">Descansar también es parte del programa. Si quieres moverte, elige algo suave abajo.</p>
          </div>
        )}

        <div className="row mt16" style={{ gap: 8 }}>
          <div className="card pad" style={{ flex: 1, padding: 14 }}><div className="h2" style={{ color: 'var(--acc)' }}>{streak(log)}</div><div className="mut xs">días seguidos</div></div>
          <div className="card pad" style={{ flex: 1, padding: 14 }}><div className="h2">{mins}</div><div className="mut xs">minutos</div></div>
          <div className="card pad" style={{ flex: 1, padding: 14 }}><div className="h2">{log.length}</div><div className="mut xs">sesiones</div></div>
        </div>

        <h2 className="h2 mt24">Para cualquier momento</h2>
        <div className="chips mt12">
          {quick.map((q) => { const I = Icon[q.icon]; return (
            <button key={q.s.id} className="chip" onClick={() => nav(`/sesion/${q.s.id}`)}><I width={16} />{q.label}</button>
          ); })}
        </div>
      </div>
    </div>
  );
}
