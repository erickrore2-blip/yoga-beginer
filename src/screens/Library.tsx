import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { POSES, POSE, CATEGORIES, type Category } from '../data/poses';
import { Header, Icon, PoseArt } from '../components/ui';
import { useApp } from '../store/app';
import { LIMITS } from '../data/program';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const levelColor = (l: number) => (l <= 2 ? 'var(--lav)' : l <= 4 ? 'var(--acc)' : 'var(--warn)');

export default function Library() {
  const nav = useNavigate();
  const { favorites } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'Todas' | 'Favoritas'>('Todas');
  const list = useMemo(() => POSES.filter((p) =>
    (cat === 'Todas' || (cat === 'Favoritas' ? favorites.includes(p.id) : p.cat === cat)) &&
    (!q || norm(p.name).includes(norm(q)) || norm(p.cat).includes(norm(q)))), [q, cat, favorites]);

  return (
    <div className="screen">
      <h1 className="h1">Posturas</h1>
      <label className="search mt16">
        <Icon.search width={18} className="dim" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar entre ${POSES.length} posturas`} aria-label="Buscar postura" />
      </label>
      <div className="chips mt12">
        {(['Todas', 'Favoritas', ...CATEGORIES] as const).map((c) => (
          <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="mut sm mt12">{list.length} posturas</div>
      <div className="grid2 mt8">
        {list.map((p, i) => (
          <motion.button key={p.id} className="pose-card" onClick={() => nav(`/postura/${p.id}`)}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.025 }}>
            <div className="art"><PoseArt id={p.id} /></div>
            <div className="meta">
              <div className="h3" style={{ fontSize: 14 }}>{p.name}</div>
              <div className="xs" style={{ color: levelColor(p.level), fontWeight: 600 }}>Fase {p.level} · {p.cat}</div>
            </div>
          </motion.button>
        ))}
      </div>
      {!list.length && <p className="mut mt24" style={{ textAlign: 'center' }}>No hay posturas con ese nombre.</p>}
    </div>
  );
}

export function PoseDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const p = POSE[id];
  const { favorites, toggleFav, limits } = useApp();
  const [mirror, setMirror] = useState(false);
  if (!p) return <div className="screen"><Header title="Postura" onBack={() => nav(-1)} /><p className="mut">No encontré esa postura.</p></div>;
  const fav = favorites.includes(p.id);
  const warn = LIMITS.filter((l) => limits.includes(l.id) && l.skip.includes(p.id));
  return (
    <div className="screen">
      <Header title={p.cat} onBack={() => nav(-1)} right={
        <button className="icon-btn" aria-label={fav ? 'Quitar de favoritas' : 'Agregar a favoritas'} onClick={() => toggleFav(p.id)} style={{ color: fav ? 'var(--warn)' : undefined }}>
          <Icon.heart width={20} fill={fav ? 'currentColor' : 'none'} />
        </button>} />
      <motion.div layout className="card" style={{ aspectRatio: '1/0.9', display: 'grid', placeItems: 'center', background: 'radial-gradient(90% 80% at 50% 40%,#2a2350,var(--s1))', position: 'relative' }}>
        <motion.div key={String(mirror)} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '90%', height: '90%' }}>
          <PoseArt id={p.id} mirror={mirror} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </motion.div>
      </motion.div>
      <div className="between mt16">
        <div>
          <h1 className="h1" style={{ fontSize: 26 }}>{p.name}</h1>
          <div className="sm mt4" style={{ color: levelColor(p.level), fontWeight: 600 }}>Desde la fase {p.level}</div>
        </div>
        <button className="chip" onClick={() => setMirror(!mirror)}>{mirror ? 'Lado derecho' : 'Ver lado izquierdo'}</button>
      </div>
      <div className="card pad mt16">
        <div className="eyebrow">Clave</div>
        <p className="mt4">{p.cue}</p>
      </div>
      {warn.length > 0 && (
        <div className="card pad mt12" style={{ borderColor: 'var(--warn)' }}>
          <div className="h3" style={{ color: 'var(--warn)' }}>Precaución</div>
          <p className="mut sm mt4">Marcaste {warn.map((w) => w.name.toLowerCase()).join(' y ')} en tus limitaciones. Esta postura se omite en tus sesiones; consulta a tu fisioterapeuta antes de hacerla.</p>
        </div>
      )}
      <button className="btn block mt20" onClick={() => nav(`/practica/pose-${p.id}`)}><Icon.play width={16} /> Practicar esta postura</button>
    </div>
  );
}
