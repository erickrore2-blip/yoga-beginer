import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store/app';
import { useProgram } from '../lib/useProgram';
import { getSession } from '../lib/sessions';
import { build, posesIn, totalSecs } from '../lib/timeline';
import { Header, Icon, PoseArt } from '../components/ui';
import { POSE } from '../data/poses';
import { AMBIENTS, audio } from '../lib/audio';

export default function SessionDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const P = useProgram();
  const { settings, setSettings } = useApp();
  const session = getSession(id);
  const built = useMemo(() => (session ? build(session, P.opts) : null), [session, P.opts]);
  if (!session || !built) return <div className="screen"><Header title="Sesión" onBack={() => nav(-1)} /><p className="mut">No encontré esta sesión.</p></div>;
  const poses = posesIn(built.segs);
  const hero = poses.find((p) => !['sentado-piernas-cruzadas', 'vaca', 'gato', 'nino', 'respiracion-abdominal'].includes(p)) ?? poses[0];
  const mins = Math.round(totalSecs(built.segs) / 60);

  return (
    <div className="screen">
      <Header title="" onBack={() => nav(-1)} />
      <div className="card" style={{ height: 230, display: 'grid', placeItems: 'center', background: 'linear-gradient(160deg,#241e47,#15122a 75%)', position: 'relative', overflow: 'hidden' }}>
        <div className="glow" style={{ width: 180, height: 180, background: 'var(--acc)', opacity: 0.15 }} />
        <PoseArt id={hero} style={{ height: 210, objectFit: 'contain', position: 'relative' }} />
      </div>
      <div className="eyebrow mt16">{session.code.length === 1 ? `Fase ${P.phase.n} · Sesión ${session.code}` : session.code}</div>
      <h1 className="h1 mt4">{session.name}</h1>
      <p className="mut mt4">{session.focus}</p>
      <div className="row mt12" style={{ gap: 16 }}>
        <span className="row sm" style={{ gap: 6 }}><Icon.clock width={16} className="dim" />{mins} min</span>
        <span className="row sm" style={{ gap: 6 }}><Icon.grid width={16} className="dim" />{poses.length} posturas</span>
        {session.warmup && <span className="sm mut">Con calentamiento</span>}
      </div>
      {built.skipped.length > 0 && (
        <div className="card pad mt16" style={{ borderColor: 'var(--warn)' }}>
          <div className="sm"><b style={{ color: 'var(--warn)' }}>Adaptada a tus limitaciones.</b> <span className="mut">Se omitieron: {built.skipped.map((p) => POSE[p]?.name ?? p).join(', ')}.</span></div>
        </div>
      )}

      <h2 className="h3 mt24">Sonido de fondo</h2>
      <div className="chips mt8">
        {AMBIENTS.map((a) => (
          <button key={a.id} className={`chip ${settings.ambient === a.id ? 'on' : ''}`} onClick={() => { setSettings({ ambient: a.id }); audio.setAmbVolume(settings.ambVol); audio.preview(a.id); }}>{a.name}</button>
        ))}
      </div>

      <h2 className="h3 mt24">Posturas</h2>
      <div className="grid2 mt12" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
        {poses.map((p) => (
          <button key={p} className="pose-card" onClick={() => nav(`/postura/${p}`)}>
            <div className="art"><PoseArt id={p} /></div>
            <div className="meta" style={{ padding: '6px 8px 8px' }}><div className="xs" style={{ fontWeight: 600, lineHeight: 1.25 }}>{POSE[p]?.name}</div></div>
          </button>
        ))}
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, padding: '14px 20px calc(16px + var(--safe-b))', background: 'linear-gradient(transparent, var(--bg) 35%)', zIndex: 25, maxWidth: 520, margin: '0 auto' }}>
        <button className="btn block" onClick={() => { audio.unlock(); nav(`/practica/${session.id}`); }}><Icon.play width={16} /> Empezar · {mins} min</button>
      </div>
    </div>
  );
}
