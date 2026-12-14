import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp, isoDate, type Feel } from '../store/app';
import { useProgram } from '../lib/useProgram';
import { getSession } from '../lib/sessions';
import { build, fmt, segLabel, totalSecs, type Seg } from '../lib/timeline';
import { AMBIENTS, audio } from '../lib/audio';
import { Icon, PoseArt } from '../components/ui';

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * x));
const R = 150, C = 2 * Math.PI * R;

export default function Player() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const P = useProgram();
  const { settings, setSettings, addLog, setFeel, log } = useApp();
  const session = getSession(id);
  const { segs } = useMemo(() => (session ? build(session, P.opts) : { segs: [] as Seg[] }), [session, P.opts]);
  const total = useMemo(() => totalSecs(segs), [segs]);
  const items = segs.length ? segs[segs.length - 1].item + 1 : 0;

  const [idx, setIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'sound' | 'exit' | null>(null);

  const st = useRef({ idx: 0, el: 0, fired: 0, last: 0, played: 0, real: 0 });
  const raf = useRef(0);
  const ringRef = useRef<SVGCircleElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const wake = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    audio.setFxVolume(settings.fxVol);
    audio.setAmbVolume(settings.ambVol);
    audio.voice = settings.voice;
    audio.vibrate = settings.vibrate;
  }, [settings]);

  const fire = useCallback(() => {
    const s = segs[st.current.idx];
    if (!s) return;
    while (st.current.fired < s.ev.length && s.ev[st.current.fired].at <= st.current.el + 1e-6) {
      const e = s.ev[st.current.fired++];
      if (e.fx) audio.play(e.fx, e.d);
      if (e.say) audio.say(e.say);
    }
  }, [segs]);

  const paint = useCallback((now: number) => {
    const s = segs[st.current.idx];
    if (!s) return;
    const el = st.current.el;
    const x = el / s.dur;
    const gEl = s.off + el;
    const remain = s.g.phaseCount && s.k !== 'prep' ? s.dur - el : s.g.total - gEl;
    if (countRef.current) countRef.current.textContent = fmt(remain);
    if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C * (1 - Math.min(1, gEl / s.g.total)));
    let sc = 0.95;
    if (s.k === 'in') sc = 0.9 + 0.1 * ease(x);
    else if (s.k === 'out') sc = 1 - 0.1 * ease(x);
    else if (s.k === 'hold') sc = 1;
    else if (s.k === 'hold2') sc = 0.9;
    else if (s.k === 'kap') sc = 0.98 - 0.05 * Math.min(1, x / 0.3);
    else sc = 0.95 + 0.04 * Math.sin(now / 1100);
    if (artRef.current) artRef.current.style.transform = `scale(${sc.toFixed(4)})`;
    if (haloRef.current) {
      const last3 = s.k !== 'prep' && s.g.total - gEl <= 3 && s.g.total >= 8;
      haloRef.current.style.background = s.k === 'prep' ? 'radial-gradient(circle, rgba(168,152,245,.28), transparent 65%)'
        : last3 ? 'radial-gradient(circle, rgba(255,138,107,.32), transparent 65%)' : 'radial-gradient(circle, rgba(242,165,65,.22), transparent 65%)';
      haloRef.current.style.transform = `scale(${(0.85 + sc * 0.25).toFixed(3)})`;
    }
    if (barRef.current) barRef.current.style.transform = `scaleX(${((st.current.played + el) / total).toFixed(4)})`;
  }, [segs, total]);

  const finish = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
    audio.stopAmbient(4);
    try { wake.current?.release(); } catch { /* */ }
    const entry = { id: `${Date.now()}`, date: isoDate(), sessionId: id, week: P.week, secs: Math.round(st.current.real) };
    addLog(entry);
    setFinished(entry.id);
  }, [addLog, id, P.week]);

  const tick = useCallback((now: number) => {
    const S = st.current;
    const dt = Math.min(0.5, (now - S.last) / 1000);
    S.last = now;
    S.el += dt;
    S.real += dt;
    fire();
    while (segs[S.idx] && S.el >= segs[S.idx].dur) {
      S.el -= segs[S.idx].dur;
      S.played += segs[S.idx].dur;
      S.idx++;
      S.fired = 0;
      fire();
      setIdx(S.idx);
    }
    if (S.idx >= segs.length) { finish(); return; }
    paint(now);
    raf.current = requestAnimationFrame(tick);
  }, [fire, paint, finish, segs]);

  const play = useCallback(async () => {
    audio.unlock();
    st.current.last = performance.now();
    if (!started) { setStarted(true); fire(); }
    audio.startAmbient(settings.ambient);
    setRunning(true);
    raf.current = requestAnimationFrame(tick);
    try { wake.current = await navigator.wakeLock?.request('screen'); } catch { /* sin bloqueo de pantalla */ }
  }, [fire, settings.ambient, started, tick]);

  const pause = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
    audio.stopSweeps();
    audio.hush();
    audio.stopAmbient(1.2);
    try { wake.current?.release(); } catch { /* */ }
  }, []);

  const jump = useCallback((dir: 1 | -1) => {
    const S = st.current;
    const cur = segs[S.idx]?.item ?? 0;
    let target = dir === 1 ? cur + 1 : (S.el > 2 || segs[S.idx]?.k !== 'prep' ? cur : cur - 1);
    target = Math.max(0, target);
    const j = segs.findIndex((s) => s.item === target);
    if (j < 0) { if (dir === 1) finish(); return; }
    audio.stopSweeps();
    S.played = segs.slice(0, j).reduce((a, s) => a + s.dur, 0);
    S.idx = j; S.el = 0; S.fired = 0;
    setIdx(j);
    if (running) fire();
    paint(performance.now());
  }, [segs, running, fire, paint, finish]);

  useEffect(() => { paint(performance.now()); }, [paint]);
  useEffect(() => () => { cancelAnimationFrame(raf.current); audio.stopAmbient(0.5); audio.stopSweeps(); audio.hush(); try { wake.current?.release(); } catch { /* */ } }, []);

  if (!session) return <div className="screen"><p className="mut">No encontré esta sesión.</p></div>;

  if (finished) {
    const entry = log.find((l) => l.id === finished);
    const feels: { f: Feel; label: string }[] = [{ f: 'comoda', label: 'Cómoda' }, { f: 'justa', label: 'Justa' }, { f: 'dificil', label: 'Muy difícil' }];
    return (
      <div className="player" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ width: 220, height: 220, display: 'grid', placeItems: 'center', position: 'relative' }}>
          <div className="glow" style={{ width: 200, height: 200, background: 'var(--acc)', opacity: 0.25 }} />
          <PoseArt id="savasana" style={{ width: 220, position: 'relative' }} />
        </motion.div>
        <h1 className="h1 mt16">Sesión completa</h1>
        <p className="mut mt4">{session.name} · {Math.max(1, Math.round((entry?.secs ?? 0) / 60))} min</p>
        <p className="mt24 h3">¿Cómo se sintió?</p>
        <div className="row mt12" style={{ justifyContent: 'center', gap: 8 }}>
          {feels.map((x) => <button key={x.f} className={`chip ${entry?.feel === x.f ? 'acc' : ''}`} onClick={() => setFeel(finished, x.f)}>{x.label}</button>)}
        </div>
        {entry?.feel === 'dificil' && <p className="mut sm mt12" style={{ maxWidth: 320 }}>Está bien. Repite esta semana antes de avanzar y usa las variantes fáciles. Si sentiste dolor, coméntalo con tu fisioterapeuta.</p>}
        <button className="btn mt32" style={{ minWidth: 220 }} onClick={() => nav('/', { replace: true })}>Terminar</button>
      </div>
    );
  }

  const s = segs[idx] ?? segs[0];
  if (!s) return <div className="player"><p className="mut">Esta sesión no tiene posturas disponibles con tus limitaciones.</p><button className="btn mt16" onClick={() => nav(-1)}>Regresar</button></div>;
  const nextSeg = segs.slice(idx).find((x) => x.item > s.item);
  const mirror = s.g.side === 'izq';
  const n = s.g.n ? Math.min(s.g.n, 20) : 0;

  return (
    <div className="player">
      <div className="between">
        <button className="icon-btn" aria-label="Salir" onClick={() => { if (running) pause(); setSheet('exit'); }}><Icon.close width={18} /></button>
        <div style={{ textAlign: 'center', minWidth: 0 }}>
          <div className="mut xs" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{session.name}</div>
          <div className="sm" style={{ fontWeight: 650 }}>Postura {s.item + 1} de {items}</div>
        </div>
        <button className="icon-btn" aria-label="Sonido" onClick={() => setSheet('sound')}><Icon.sound width={18} /></button>
      </div>
      <div className="mt12" style={{ height: 4, borderRadius: 2, background: 'var(--line)', overflow: 'hidden' }}>
        <i ref={barRef as React.RefObject<HTMLElement>} style={{ display: 'block', height: '100%', background: 'linear-gradient(90deg,var(--lav),var(--acc))', transformOrigin: 'left', transform: 'scaleX(0)' }} />
      </div>

      <div className="stage">
        <div style={{ position: 'relative', width: 'min(84vw, 330px)', aspectRatio: '1', display: 'grid', placeItems: 'center' }}>
          <div ref={haloRef} style={{ position: 'absolute', inset: '-8%', borderRadius: '50%', transition: 'background .6s' }} />
          <svg viewBox="0 0 330 330" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs><linearGradient id="rg"><stop offset="0" stopColor="#A898F5" /><stop offset="1" stopColor="#F2A541" /></linearGradient></defs>
            <circle cx="165" cy="165" r={R} fill="none" stroke="var(--line)" strokeWidth="6" />
            <circle ref={ringRef} cx="165" cy="165" r={R} fill="none" stroke="url(#rg)" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} transform="rotate(-90 165 165)" />
            <circle cx="165" cy="165" r="128" fill="#A898F5" opacity=".07" />
          </svg>
          <div ref={artRef} style={{ width: '82%', height: '82%', display: 'grid', placeItems: 'center', willChange: 'transform' }}>
            <AnimatePresence mode="popLayout">
              <motion.div key={`${s.g.pose}-${s.g.side}`} style={{ width: '100%', height: '100%', gridArea: '1/1' }}
                initial={{ opacity: 0, scale: 0.9, rotateY: mirror ? -90 : 0, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, rotateY: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.06, filter: 'blur(6px)' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                <PoseArt id={s.g.pose} mirror={mirror} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <AnimatePresence mode="wait">
          <motion.div key={s.item} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <div className="h2" style={{ fontSize: 24 }}>{s.g.title}</div>
            <div className="mut sm" style={{ minHeight: 20 }}>{s.g.sub}</div>
          </motion.div>
        </AnimatePresence>
        <div className="row mt12" style={{ justifyContent: 'center', alignItems: 'baseline', gap: 14 }}>
          <div style={{ fontSize: 19, fontWeight: 650, color: s.k === 'prep' ? 'var(--lav)' : s.k === 'out' ? 'var(--acc)' : 'var(--lav)', minWidth: 90, textAlign: 'right' }}>{segLabel(s)}</div>
          <div ref={countRef} className="count">0:00</div>
        </div>
        <div className="dots mt12" style={{ minHeight: 9 }}>
          {s.k !== 'prep' && Array.from({ length: n }, (_, i) => <i key={i} className={i < (s.bi ?? 0) ? 'on' : i === s.bi ? 'now' : ''} />)}
        </div>
        <div className="mut sm mt8" style={{ minHeight: 40, padding: '0 10px' }}>{s.g.cue}</div>
      </div>

      <div className="row mt8" style={{ justifyContent: 'center', gap: 36 }}>
        <button aria-label="Anterior" onClick={() => jump(-1)} style={{ color: 'var(--mut)' }}><Icon.prev width={28} /></button>
        <button className="big-play" aria-label={running ? 'Pausar' : 'Reproducir'} onClick={() => (running ? pause() : play())} style={{ color: 'var(--acc-ink)' }}>
          {running ? <Icon.pause width={28} /> : <Icon.play width={28} style={{ marginLeft: 3 }} />}
        </button>
        <button aria-label="Siguiente" onClick={() => jump(1)} style={{ color: 'var(--mut)' }}><Icon.next width={28} /></button>
      </div>

      <button className="card between mt16" style={{ padding: '10px 14px', width: '100%' }} onClick={() => setSheet('sound')}>
        <span className="row" style={{ gap: 10 }}>
          <Icon.wave width={26} style={{ color: settings.ambient === 'silencio' ? 'var(--dim)' : 'var(--lav)' }} />
          <span style={{ textAlign: 'left' }}><span className="sm" style={{ fontWeight: 650, display: 'block' }}>{AMBIENTS.find((a) => a.id === settings.ambient)?.name}</span><span className="xs mut">Sonido de meditación</span></span>
        </span>
        <span className="xs mut" style={{ maxWidth: 140, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nextSeg ? `Sigue: ${nextSeg.g.title}` : 'Última postura'}</span>
      </button>
      {!started && <div className="xs dim mt8" style={{ textAlign: 'center' }}>Duración total {fmt(total)} · toca ▶ para empezar</div>}

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div className="sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(null)} />
            <motion.div className="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
              <div className="grab" />
              {sheet === 'sound' ? (
                <>
                  <div className="h2">Sonido</div>
                  <div className="chips mt12">
                    {AMBIENTS.map((a) => (
                      <button key={a.id} className={`chip ${settings.ambient === a.id ? 'on' : ''}`} onClick={() => { setSettings({ ambient: a.id }); if (running) audio.startAmbient(a.id); else audio.preview(a.id); }}>{a.name}</button>
                    ))}
                  </div>
                  <label className="field mt16">Volumen del ambiente<input type="range" min={0} max={1} step={0.05} value={settings.ambVol} onChange={(e) => { setSettings({ ambVol: +e.target.value }); audio.setAmbVolume(+e.target.value); }} /></label>
                  <label className="field mt8">Volumen de campanas y tin<input type="range" min={0} max={1} step={0.05} value={settings.fxVol} onChange={(e) => { setSettings({ fxVol: +e.target.value }); audio.setFxVolume(+e.target.value); audio.play('tin'); }} /></label>
                  <button className="btn ghost block mt16" onClick={() => setSheet(null)}>Listo</button>
                </>
              ) : (
                <>
                  <div className="h2">¿Terminar la sesión?</div>
                  <p className="mut sm mt4">Llevas {fmt(st.current.played + st.current.el)} de {fmt(total)}.</p>
                  <button className="btn block mt16" onClick={() => { setSheet(null); play(); }}>Seguir practicando</button>
                  <button className="btn ghost block mt8" onClick={() => { setSheet(null); if (st.current.real > 60) finish(); else nav(-1); }}>Guardar y salir</button>
                  <button className="btn ghost block mt8" style={{ color: 'var(--warn)' }} onClick={() => { audio.stopAmbient(0.3); nav(-1); }}>Salir sin guardar</button>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
