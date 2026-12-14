/**
 * Motor de sonido: efectos (tin, campanas, tonos de respiración), ambiente de meditación
 * generado en tiempo real y voz guía. Todo se sintetiza con Web Audio, sin archivos externos.
 */
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const NATIVE = Capacitor.isNativePlatform();

export type Fx = 'tin' | 'tintin' | 'agudo' | 'campana' | 'larga' | 'doble' | 'cuenco' | 'tres' | 'tic' | 'sube' | 'baja';
export type Ambient = 'cuencos-lluvia' | 'cuencos' | 'lluvia' | 'oceano' | 'silencio';

export const AMBIENTS: { id: Ambient; name: string }[] = [
  { id: 'cuencos-lluvia', name: 'Cuencos y lluvia suave' },
  { id: 'cuencos', name: 'Cuencos tibetanos' },
  { id: 'lluvia', name: 'Lluvia suave' },
  { id: 'oceano', name: 'Olas del mar' },
  { id: 'silencio', name: 'Silencio' },
];

const VIB: Partial<Record<Fx, number[]>> = {
  tin: [40], tintin: [40, 80, 40], agudo: [30], campana: [120], larga: [300],
  doble: [150, 120, 150], cuenco: [400], tres: [300, 200, 300, 200, 300], tic: [15],
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private fxBus!: GainNode;
  private ambBus!: GainNode;
  private master!: GainNode;
  private sweeps: OscillatorNode[] = [];
  private ambNodes: AudioNode[] = [];
  private ambTimer: number | null = null;
  private current: Ambient | null = null;
  fxVolume = 0.8;
  ambVolume = 0.5;
  vibrate = true;
  voice = true;

  private ensure(): AudioContext {
    if (!this.ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new C();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.fxBus = this.ctx.createGain();
      this.fxBus.gain.value = this.fxVolume;
      this.fxBus.connect(this.master);
      this.ambBus = this.ctx.createGain();
      this.ambBus.gain.value = 0;
      this.ambBus.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() { this.ensure(); }

  setFxVolume(v: number) { this.fxVolume = v; if (this.ctx) this.fxBus.gain.value = v; }
  setAmbVolume(v: number) {
    this.ambVolume = v;
    if (this.ctx && this.current) this.ambBus.gain.setTargetAtTime(v * 0.9, this.ctx.currentTime, 0.3);
  }

  private bell(f: number, ratios: number[], amps: number[], decay: number, when = 0, vol = 1, bus?: GainNode) {
    const c = this.ensure();
    const t = c.currentTime + when;
    ratios.forEach((r, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(amps[i] * vol, 0.0002), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay * (1 - i * 0.18));
      o.connect(g).connect(bus ?? this.fxBus);
      o.start(t);
      o.stop(t + decay + 0.1);
    });
  }

  private sweep(a: number, b: number, dur: number) {
    const c = this.ensure();
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(a, t);
    o.frequency.linearRampToValueAtTime(b, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1, t + Math.min(0.5, dur / 3));
    g.gain.setValueAtTime(0.1, t + Math.max(0.6, dur - 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.fxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
    this.sweeps.push(o);
  }

  private tic() {
    const c = this.ensure();
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1300, t);
    o.frequency.exponentialRampToValueAtTime(500, t + 0.04);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(this.fxBus);
    o.start(t);
    o.stop(t + 0.1);
  }

  play(fx: Fx, dur = 4) {
    const B = [1, 2.76, 5.4];
    const BA = [0.32, 0.09, 0.035];
    switch (fx) {
      case 'tin': this.bell(1568, B, BA, 1.4); break;
      case 'agudo': this.bell(2637, [1, 2.76], [0.26, 0.05], 0.7); break;
      case 'tintin': this.bell(1568, B, BA, 1); this.bell(1568, B, BA, 1, 0.2); break;
      case 'campana': this.bell(880, [1, 2, 2.76, 5.4], [0.28, 0.11, 0.07, 0.03], 3); break;
      case 'larga': this.bell(660, [1, 2, 2.76, 5.4], [0.32, 0.13, 0.07, 0.03], 5); break;
      case 'doble': this.bell(880, [1, 2, 2.76], [0.28, 0.1, 0.06], 2.5); this.bell(880, [1, 2, 2.76], [0.28, 0.1, 0.06], 2.5, 0.5); break;
      case 'cuenco': this.bell(196, [1, 1.008, 2.71, 5.15], [0.33, 0.28, 0.1, 0.04], 8); break;
      case 'tres': [0, 2.5, 5].forEach((w, i) => this.bell(196, [1, 1.008, 2.71], [0.3, 0.26, 0.08], 7, w, 1 - i * 0.28)); break;
      case 'tic': this.tic(); break;
      case 'sube': this.sweep(330, 523, dur); break;
      case 'baja': this.sweep(523, 330, dur); break;
    }
    if (this.vibrate && VIB[fx] && 'vibrate' in navigator) {
      try { navigator.vibrate(VIB[fx]!); } catch { /* sin vibración */ }
    }
  }

  stopSweeps() {
    this.sweeps.forEach((o) => { try { o.stop(); } catch { /* ya detenido */ } });
    this.sweeps = [];
  }

  say(text: string) {
    if (!this.voice) return;
    if (NATIVE) { void TextToSpeech.stop().catch(() => {}); void TextToSpeech.speak({ text, lang: 'es-MX', rate: 0.95, volume: 1 }).catch(() => {}); return; }
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-MX';
      u.rate = 0.95;
      const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith('es'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch { /* sin voz */ }
  }
  hush() {
    if (NATIVE) { void TextToSpeech.stop().catch(() => {}); return; }
    try { speechSynthesis.cancel(); } catch { /* sin voz */ }
  }

  /* ---------- Ambiente de meditación ---------- */
  private noise(kind: 'rain' | 'ocean') {
    const c = this.ensure();
    const len = c.sampleRate * 4;
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) { // ruido rosa
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12;
      }
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'rain' ? 2400 : 900;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = kind === 'rain' ? 400 : 80;
    const g = c.createGain();
    g.gain.value = kind === 'rain' ? 0.28 : 0.4;
    src.connect(hp).connect(lp).connect(g).connect(this.ambBus);
    if (kind === 'ocean') { // olas lentas
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = 0.09;
      lg.gain.value = 0.32;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
      this.ambNodes.push(lfo);
    }
    src.start();
    this.ambNodes.push(src);
  }

  private drone() {
    const c = this.ensure();
    const g = c.createGain();
    g.gain.value = 0.05;
    g.connect(this.ambBus);
    [[110, 0], [110.6, 0.3], [164.8, 0], [220.4, 0.5]].forEach(([f, det]) => {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = f + det;
      const og = c.createGain();
      og.gain.value = f > 200 ? 0.25 : 0.6;
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = 0.05 + Math.random() * 0.07;
      lg.gain.value = 0.25;
      lfo.connect(lg).connect(og.gain);
      o.connect(og).connect(g);
      o.start();
      lfo.start();
      this.ambNodes.push(o, lfo);
    });
  }

  private scheduleBowls() {
    const strike = () => {
      const notes = [196, 220, 261.6, 293.7, 329.6];
      const f = notes[Math.floor(Math.random() * notes.length)];
      this.bell(f, [1, 1.006, 2.71, 5.15], [0.16, 0.13, 0.05, 0.02], 9, 0, 1, this.ambBus);
      this.ambTimer = window.setTimeout(strike, 14000 + Math.random() * 16000);
    };
    this.ambTimer = window.setTimeout(strike, 2500);
  }

  startAmbient(kind: Ambient) {
    this.stopAmbient(0.01);
    if (kind === 'silencio') return;
    const c = this.ensure();
    this.current = kind;
    if (kind === 'cuencos-lluvia' || kind === 'lluvia') this.noise('rain');
    if (kind === 'oceano') this.noise('ocean');
    if (kind === 'cuencos-lluvia' || kind === 'cuencos') { this.drone(); this.scheduleBowls(); }
    this.ambBus.gain.cancelScheduledValues(c.currentTime);
    this.ambBus.gain.setValueAtTime(0.0001, c.currentTime);
    this.ambBus.gain.linearRampToValueAtTime(this.ambVolume * 0.9, c.currentTime + 3);
  }

  stopAmbient(fade = 1.5) {
    if (this.ambTimer) { clearTimeout(this.ambTimer); this.ambTimer = null; }
    const nodes = this.ambNodes;
    this.ambNodes = [];
    this.current = null;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.ambBus.gain.cancelScheduledValues(t);
    this.ambBus.gain.setValueAtTime(this.ambBus.gain.value, t);
    this.ambBus.gain.linearRampToValueAtTime(0, t + fade);
    window.setTimeout(() => nodes.forEach((n) => { try { (n as OscillatorNode).stop(); } catch { /* */ } n.disconnect(); }), fade * 1000 + 100);
  }

  /** Vista previa de 6 s de un ambiente. */
  preview(kind: Ambient) {
    this.startAmbient(kind);
    window.setTimeout(() => this.stopAmbient(2), 6000);
  }
}

export const audio = new AudioEngine();
