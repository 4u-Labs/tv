/**
 * Retro hardware & CRT sound synthesizer using Web Audio API.
 * Requires zero external audio assets and initializes lazily on user gesture.
 */

class RetroSoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterLevel = 0.45;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  _noiseBuffer(ctx, durationSec) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Short tactile mechanical plastic switch click */
  click() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.025);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22 * this.masterLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Subtle low plastic thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.025);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.18 * this.masterLevel, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  /** CRT power-on thump + gentle high-voltage tube bloom */
  powerOn() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low degauss thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(110, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.35 * this.masterLevel, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.24);

    // Soft static bloom
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.32);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.11 * this.masterLevel, now + 0.06);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Classic CRT power-off pitch-drop pop */
  powerOff() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(750, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.16);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18 * this.masterLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Band-pass filtered white noise static burst for channel zapping */
  staticBurst(durationMs = 360) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sec = Math.max(0.08, durationSecFromMs(durationMs));

    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, sec);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(0.7, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * this.masterLevel, now + 0.03);
    gain.gain.setValueAtTime(0.12 * this.masterLevel, now + sec * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + sec);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  /** Mechanical VHS cassette loading whir + clunk */
  vhsLoad() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const motor = ctx.createOscillator();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(95, now);
    motor.frequency.linearRampToValueAtTime(138, now + 0.24);
    motor.frequency.linearRampToValueAtTime(80, now + 0.4);

    const mFilter = ctx.createBiquadFilter();
    mFilter.type = 'lowpass';
    mFilter.frequency.setValueAtTime(360, now);

    const mGain = ctx.createGain();
    mGain.gain.setValueAtTime(0.001, now);
    mGain.gain.linearRampToValueAtTime(0.11 * this.masterLevel, now + 0.05);
    mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    motor.connect(mFilter);
    mFilter.connect(mGain);
    mGain.connect(ctx.destination);
    motor.start(now);
    motor.stop(now + 0.44);
  }
}

function durationSecFromMs(ms) {
  return ms / 1000;
}

export const soundFX = new RetroSoundFX();
