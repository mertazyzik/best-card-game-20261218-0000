'use strict';
/* Procedural WebAudio: card swishes, hits, coins, fanfares. No audio files. */
const Snd = {
  ctx: null, muted: false,
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* silent */ } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return; this.ensure(); if (!this.ctx) return;
    const t = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq) {
    if (this.muted) return; this.ensure(); if (!this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900;
    const g = this.ctx.createGain(); g.gain.value = vol || 0.14;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start();
  },
  play(name) {
    if (this.muted) return;
    switch (name) {
      case 'draw': this.noise(0.12, 0.08, 1600); break;
      case 'card': this.noise(0.16, 0.13, 1100); this.tone(520, 0.1, 'triangle', 0.06, 780); break;
      case 'hit': this.noise(0.14, 0.2, 420); this.tone(150, 0.16, 'square', 0.09, 70); break;
      case 'block': this.tone(300, 0.14, 'triangle', 0.12, 210); this.noise(0.08, 0.07, 2400); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.09, null, i * 0.09)); break;
      case 'coin': this.tone(1320, 0.1, 'square', 0.05); this.tone(1760, 0.18, 'square', 0.05, null, 0.07); break;
      case 'hurt': this.tone(220, 0.2, 'sawtooth', 0.09, 110); break;
      case 'click': this.tone(700, 0.06, 'triangle', 0.07, 900); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.12, null, i * 0.13)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.11, null, i * 0.18)); break;
      case 'relic': [880, 1109, 1319].forEach((f, i) => this.tone(f, 0.26, 'sine', 0.1, null, i * 0.1)); break;
    }
  },
};
