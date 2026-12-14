import { useState } from 'react';
import { useApp } from '../store/app';
import { useProgram } from '../lib/useProgram';
import { AMBIENTS, audio } from '../lib/audio';
import { LIMITS, PHASES } from '../data/program';
import { Switch } from '../components/ui';

export default function Settings() {
  const S = useApp();
  const P = useProgram();
  const [confirm, setConfirm] = useState(false);
  const set = S.setSettings;
  const st = S.settings;

  return (
    <div className="screen">
      <h1 className="h1">Ajustes</h1>

      <div className="card pad mt16">
        <label className="field">Tu nombre<input className="input" value={S.name} onChange={(e) => S.setName(e.target.value)} placeholder="Opcional" /></label>
        <div className="field mt16">Semana del programa
          <div className="between">
            <button className="btn ghost sm" onClick={() => S.setWeek(P.week - 1)} aria-label="Semana anterior">−</button>
            <div style={{ textAlign: 'center' }}><div className="h2" style={{ color: 'var(--ink)' }}>Semana {P.week}</div><div className="xs mut">Fase {P.phase.n} · {P.phase.name}</div></div>
            <button className="btn ghost sm" onClick={() => S.setWeek(P.week + 1)} aria-label="Semana siguiente">+</button>
          </div>
        </div>
        <div className="chips mt12">
          {PHASES.map((ph) => <button key={ph.n} className={`chip ${P.phase.n === ph.n ? 'on' : ''}`} onClick={() => S.setWeek(ph.weeks[0])}>F{ph.n} · {ph.name}</button>)}
        </div>
      </div>

      <h2 className="h3 mt24">Sonido</h2>
      <div className="card pad mt8">
        <div className="field">Ambiente de meditación</div>
        <div className="chips mt8">
          {AMBIENTS.map((a) => <button key={a.id} className={`chip ${st.ambient === a.id ? 'on' : ''}`} onClick={() => { set({ ambient: a.id }); audio.setAmbVolume(st.ambVol); audio.preview(a.id); }}>{a.name}</button>)}
        </div>
        <label className="field mt16">Volumen del ambiente<input type="range" min={0} max={1} step={0.05} value={st.ambVol} onChange={(e) => { set({ ambVol: +e.target.value }); audio.setAmbVolume(+e.target.value); }} /></label>
        <label className="field">Volumen de campanas y tin<input type="range" min={0} max={1} step={0.05} value={st.fxVol} onChange={(e) => { set({ fxVol: +e.target.value }); audio.setFxVolume(+e.target.value); audio.play('tin'); }} /></label>
        <label className="field mt8">Tin mientras sostienes
          <select className="input" value={st.freq} onChange={(e) => set({ freq: e.target.value as typeof st.freq })}>
            <option value="breath">En cada respiración</option><option value="5">Cada 5 segundos</option><option value="10">Cada 10 segundos</option><option value="end">Solo al final</option>
          </select>
        </label>
        <label className="field mt16">Ritmo al sostener: inhala {st.inh} s · exhala {st.inh + 1} s
          <input type="range" min={3} max={6} step={1} value={st.inh} onChange={(e) => set({ inh: +e.target.value })} />
        </label>
        <div className="setting"><span>Voz guía</span><Switch on={st.voice} onChange={(v) => set({ voice: v })} label="Voz guía" /></div>
        <div className="setting"><span>Vibración</span><Switch on={st.vibrate} onChange={(v) => set({ vibrate: v })} label="Vibración" /></div>
      </div>

      <h2 className="h3 mt24">Limitaciones físicas</h2>
      <p className="mut xs mt4">Las posturas de riesgo se omiten automáticamente.</p>
      <div className="chips mt8" style={{ flexWrap: 'wrap', margin: 0, padding: 0 }}>
        {LIMITS.map((l) => <button key={l.id} className={`chip ${S.limits.includes(l.id) ? 'acc' : ''}`} onClick={() => S.setLimits(S.limits.includes(l.id) ? S.limits.filter((x) => x !== l.id) : [...S.limits, l.id])}>{l.name}</button>)}
      </div>

      <div className="card pad mt24">
        <div className="h3">Seguridad</div>
        <p className="mut sm mt4">Estira hasta una tensión de 4–5 sobre 10, nunca al dolor. Si tienes una lesión, presión alta, problemas de columna o estás embarazada, consulta a tu médico o fisioterapeuta antes de practicar. Esta app no sustituye a un instructor.</p>
      </div>

      <div className="mt24">
        {!confirm ? <button className="btn ghost block" onClick={() => setConfirm(true)}>Borrar mi avance</button>
          : <button className="btn ghost block" style={{ color: 'var(--warn)', borderColor: 'var(--warn)' }} onClick={() => { S.reset(); setConfirm(false); }}>Toca otra vez para borrar todo</button>}
      </div>
      <p className="xs dim mt16" style={{ textAlign: 'center' }}>Respira · yoga en casa · v1.0</p>
    </div>
  );
}
