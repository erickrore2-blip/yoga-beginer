import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../store/app';
import { LEVEL_TEST, LIMITS, phaseOfWeek } from '../data/program';
import { PoseArt, Icon } from '../components/ui';
import { audio } from '../lib/audio';

export default function Onboarding() {
  const finish = useApp((s) => s.finishOnboarding);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [week, setWeek] = useState(1);
  const [limits, setLimits] = useState<string[]>([]);
  const ph = phaseOfWeek(week);

  const pages = [
    <div key="0" className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
      <div style={{ width: 260, height: 260, display: 'grid', placeItems: 'center', position: 'relative' }}>
        <div className="glow" style={{ width: 220, height: 220, background: 'var(--lav2)', opacity: 0.6 }} />
        <PoseArt id="sentado-piernas-cruzadas" style={{ width: 250, position: 'relative' }} />
      </div>
      <h1 className="h1 mt16">Respira</h1>
      <p className="mut mt8" style={{ maxWidth: 320 }}>Yoga en casa, de principiante a avanzado en 32 semanas, guiado por tu respiración.</p>
      <label className="field mt24" style={{ width: '100%', textAlign: 'left' }}>¿Cómo te llamas?<input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre (opcional)" /></label>
    </div>,
    <div key="1">
      <div className="eyebrow">Prueba de nivel</div>
      <h1 className="h1 mt4">¿Qué puedes hacer hoy?</h1>
      <p className="mut sm mt8">Elige la última frase que sea cierta para ti. Así empiezas en la fase correcta.</p>
      <div className="stack gap8 mt16">
        {LEVEL_TEST.map((l) => (
          <button key={l.week} className="list-item" style={{ padding: 14, borderColor: week === l.week ? 'var(--acc)' : undefined }} onClick={() => setWeek(l.week)}>
            <span style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid', borderColor: week === l.week ? 'var(--acc)' : 'var(--line)', background: week === l.week ? 'var(--acc)' : 'transparent', display: 'grid', placeItems: 'center', color: 'var(--acc-ink)', flex: 'none' }}>{week === l.week && <Icon.check width={12} />}</span>
            <span className="sm" style={{ flex: 1 }}>{l.q}</span>
          </button>
        ))}
      </div>
      <p className="sm mt16" style={{ color: 'var(--lav)' }}>Empezarás en la fase {ph.n}: {ph.name}.</p>
    </div>,
    <div key="2">
      <div className="eyebrow">Tu cuerpo</div>
      <h1 className="h1 mt4">¿Alguna limitación?</h1>
      <p className="mut sm mt8">Las posturas de riesgo se quitarán de tus sesiones. Puedes cambiarlo después en Ajustes.</p>
      <div className="chips mt16" style={{ flexWrap: 'wrap', margin: 0, padding: 0 }}>
        {LIMITS.map((l) => <button key={l.id} className={`chip ${limits.includes(l.id) ? 'acc' : ''}`} onClick={() => setLimits(limits.includes(l.id) ? limits.filter((x) => x !== l.id) : [...limits, l.id])}>{l.name}</button>)}
      </div>
      <div className="card pad mt24">
        <div className="h3">Antes de empezar</div>
        <p className="mut sm mt4">Estira hasta una tensión moderada, nunca al dolor. Si tienes una lesión, presión alta o estás embarazada, consulta a tu médico o fisioterapeuta. Solo necesitas un tapete, un cinturón y dos libros o cojines.</p>
      </div>
    </div>,
  ];

  return (
    <div className="screen" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 'calc(24px + var(--safe-b))' }}>
      <div className="row" style={{ gap: 6 }}>{[0, 1, 2].map((i) => <i key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--acc)' : 'var(--line)' }} />)}</div>
      <div style={{ flex: 1, marginTop: 24 }}>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>{pages[step]}</motion.div>
        </AnimatePresence>
      </div>
      <div className="row mt24">
        {step > 0 && <button className="btn ghost" onClick={() => setStep(step - 1)}>Atrás</button>}
        <button className="btn" style={{ flex: 1 }} onClick={() => { audio.unlock(); if (step < 2) setStep(step + 1); else finish(name.trim(), week, limits); }}>{step < 2 ? 'Continuar' : 'Empezar mi plan'}</button>
      </div>
    </div>
  );
}
