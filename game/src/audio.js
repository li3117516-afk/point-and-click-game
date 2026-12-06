// Original sounds, synthesized with WebAudio — no audio files. Everything
// is created lazily on the first user gesture, so the page never asks for
// sound before the player has clicked.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  /** Create the context on a user gesture (browsers block audio before one). */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** A short filtered-noise burst (match strike, paper rustle). */
  noise({ duration = 0.12, frequency = 2400, gain = 0.12 } = {}) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t);
  }

  /** A soft sine blip for clicks and selections. */
  blip(frequency = 660, duration = 0.07, gain = 0.08) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  /** The shrine bell: a struck fundamental with two inharmonic partials
   *  that decay at different rates, the way a small bronze bell does. */
  bell() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const partials = [
      { f: 523.25, g: 0.22, d: 2.2 },
      { f: 784.0, g: 0.1, d: 1.4 },
      { f: 1318.5, g: 0.05, d: 0.9 },
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = p.f;
      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(p.g, t);
      amp.gain.exponentialRampToValueAtTime(0.0008, t + p.d);
      osc.connect(amp).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + p.d);
    }
  }

  /** A wooden creak: a low sawtooth sliding down through a low-pass filter. */
  creak() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.5);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.05, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(filter).connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  /** A cat's purr: a low triangle wave trembling at 25 Hz. */
  purr() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 55;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 25;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(osc.frequency);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(0.09, t + 0.15);
    amp.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 1.15);
    lfo.stop(t + 1.15);
  }
}
