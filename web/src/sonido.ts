/* Sonido sintetizado en el navegador (sin archivos): viento filtrado que sigue al
   desplazamiento, un colchón cálido de pocas notas, toques muy suaves y un acorde breve al
   amanecer. Apagado por defecto; solo se crea el contexto de audio cuando se enciende. */
type Ctx = AudioContext;

class Sonido {
  private AC: Ctx | null = null;
  private maestro!: GainNode;
  private vientoG!: GainNode;
  private vientoF!: BiquadFilterNode;
  private colchonG!: GainNode;
  private encendido = false;
  portada = true;

  get on(): boolean { return this.encendido; }

  private crear() {
    const AC = new AudioContext();
    this.AC = AC;
    this.maestro = AC.createGain(); this.maestro.gain.value = 0; this.maestro.connect(AC.destination);
    const len = AC.sampleRate * 3, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2) * 0.9; }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    this.vientoF = AC.createBiquadFilter(); this.vientoF.type = "bandpass"; this.vientoF.frequency.value = 380; this.vientoF.Q.value = 0.7;
    this.vientoG = AC.createGain(); this.vientoG.gain.value = 0.1;
    src.connect(this.vientoF); this.vientoF.connect(this.vientoG); this.vientoG.connect(this.maestro); src.start();
    const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    this.colchonG = AC.createGain(); this.colchonG.gain.value = 0; lp.connect(this.colchonG); this.colchonG.connect(this.maestro);
    [110, 164.8, 220.4].forEach((f, k) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = "triangle"; o.frequency.value = f; o.detune.value = (k - 1) * 4; g.gain.value = [0.05, 0.035, 0.015][k];
      const lfo = AC.createOscillator(), lg = AC.createGain();
      lfo.frequency.value = 0.07 + k * 0.03; lg.gain.value = 0.02; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.connect(g); g.connect(lp); o.start();
    });
  }

  private rampa(p: AudioParam, v: number, t = 0.4) {
    if (!this.AC) return;
    p.cancelScheduledValues(this.AC.currentTime); p.setTargetAtTime(v, this.AC.currentTime, t);
  }

  poner(on: boolean) {
    if (on && !this.AC) this.crear();
    if (!this.AC) return;
    if (this.AC.state === "suspended") void this.AC.resume();
    this.encendido = on;
    this.rampa(this.maestro.gain, on ? 0.55 : 0, 0.5);
    if (on) this.rampa(this.colchonG.gain, this.portada ? 0.9 : 0.25, 1.2);
  }

  modo(portada: boolean) { this.portada = portada; if (this.encendido) this.rampa(this.colchonG.gain, portada ? 0.9 : 0.2, 1.5); }

  /** vel: 0..1 (desplazamiento), viento: 0..1 (fuerza del viento del modelo). */
  viento(vel: number, viento: number) {
    if (!this.encendido || !this.AC) return;
    const k = Math.min(1, vel * 0.8 + viento * 0.5);
    this.vientoF.frequency.setTargetAtTime(300 + k * 900, this.AC.currentTime, 0.25);
    this.vientoG.gain.setTargetAtTime(0.07 + k * 0.16, this.AC.currentTime, 0.3);
  }

  toque(agudo = false) {
    if (!this.encendido || !this.AC) return;
    const AC = this.AC, t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(agudo ? 1180 : 760, t); o.frequency.exponentialRampToValueAtTime(agudo ? 820 : 520, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(this.maestro); o.start(t); o.stop(t + 0.14);
  }

  soplo(dur = 2) {
    if (!this.encendido || !this.AC) return;
    const t = this.AC.currentTime, F = this.vientoF.frequency, G = this.vientoG.gain;
    F.cancelScheduledValues(t); F.setValueAtTime(F.value, t); F.linearRampToValueAtTime(1500, t + dur * 0.45); F.linearRampToValueAtTime(420, t + dur);
    G.cancelScheduledValues(t); G.setValueAtTime(G.value, t); G.linearRampToValueAtTime(0.28, t + dur * 0.45); G.linearRampToValueAtTime(0.08, t + dur);
  }

  amanecer(sube: boolean) {
    if (!this.encendido || !this.AC) return;
    const AC = this.AC, notas = sube ? [440, 523.3, 587.3, 659.3, 784] : [784, 659.3, 587.3, 523.3, 440];
    notas.forEach((f, k) => {
      const t = AC.currentTime + k * 0.11, o = AC.createOscillator(), g = AC.createGain(), vib = AC.createOscillator(), vg = AC.createGain();
      o.type = "sine"; o.frequency.value = f; vib.frequency.value = 5.2; vg.gain.value = f * 0.004; vib.connect(vg); vg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g); g.connect(this.maestro); o.start(t); vib.start(t); o.stop(t + 1.7); vib.stop(t + 1.7);
    });
  }
}

export const sonido = new Sonido();
