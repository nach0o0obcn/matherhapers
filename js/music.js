// ============================================================
//  Música sintetizada en directo (WebAudio, sin archivos):
//  techno, electrónica y rock. Cada mundo tiene su canción,
//  generada siempre igual a partir de su semilla.
// ============================================================
'use strict';

// estilo, tempo, tono (nota MIDI de la tónica), escala y semilla de cada mundo
const MUSIC_STAGE = {
  calle:       { style: 'rock',    bpm: 150, root: 40, scale: 'minor',    seed: 11 },
  terraza:     { style: 'electro', bpm: 122, root: 45, scale: 'dorian',   seed: 12 },
  parque:      { style: 'electro', bpm: 118, root: 43, scale: 'minor',    seed: 13 },
  piramides:   { style: 'techno',  bpm: 128, root: 40, scale: 'phrygian', seed: 14 },
  papa:        { style: 'rock',    bpm: 160, root: 45, scale: 'minor',    seed: 15 },
  maristas:    { style: 'rock',    bpm: 172, root: 43, scale: 'minor',    seed: 16 },
  sanjuan:     { style: 'electro', bpm: 124, root: 41, scale: 'dorian',   seed: 17 },
  snack:       { style: 'rock',    bpm: 140, root: 38, scale: 'minor',    seed: 18 },
  discoteca:   { style: 'techno',  bpm: 132, root: 41, scale: 'minor',    seed: 19 },
  ciutadella:  { style: 'electro', bpm: 120, root: 44, scale: 'minor',    seed: 20 },
  topxic:      { style: 'techno',  bpm: 134, root: 39, scale: 'phrygian', seed: 21 },
  bolsa:       { style: 'techno',  bpm: 126, root: 38, scale: 'minor',    seed: 22 },
  sagrada:     { style: 'rock',    bpm: 132, root: 42, scale: 'minor',    seed: 23 },
  cine:        { style: 'electro', bpm: 110, root: 45, scale: 'minor',    seed: 24 },
  espanyol:    { style: 'rock',    bpm: 156, root: 40, scale: 'minor',    seed: 25 },
  barceloneta: { style: 'electro', bpm: 124, root: 46, scale: 'dorian',   seed: 26 },
  montjuic:    { style: 'techno',  bpm: 128, root: 43, scale: 'minor',    seed: 27 },
  ramblas:     { style: 'rock',    bpm: 146, root: 45, scale: 'minor',    seed: 28 },
  gotic:       { style: 'techno',  bpm: 130, root: 40, scale: 'phrygian', seed: 29 },
  gracia:      { style: 'electro', bpm: 122, root: 42, scale: 'dorian',   seed: 30 },
  _menu:       { style: 'electro', bpm: 108, root: 45, scale: 'minor',    seed: 3, chill: true },
};
const MUSIC_SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
};
const MUSIC_PROG = {
  techno:  [[0, 0, 5, 3], [0, 0, 6, 5], [0, 3, 0, 4], [0, 0, 0, 6]],
  electro: [[0, 5, 2, 6], [0, 3, 5, 4], [5, 3, 0, 6], [0, 6, 5, 6]],
  rock:    [[0, 5, 6, 4], [0, 3, 5, 6], [0, 6, 5, 6], [0, 2, 3, 5]],
};
const midiHz = n => 440 * Math.pow(2, (n - 69) / 12);

const Music = {
  on: (() => { try { return localStorage.getItem('mh_music') !== '0'; } catch (e) { return true; } })(),
  vol: 0.34,
  heat: 0,            // 0..1: sube con el último asalto, poca vida o el súper (añade capas)
  bus: null, song: null, timer: null, step: 0, nextT: 0, ducked: false,

  _build() {
    const c = Sfx.ctx;
    if (!c) return false;
    if (this.bus) return true;
    this.bus = c.createGain(); this.bus.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    this.bus.connect(comp); comp.connect(c.destination);
    // acordes / pads (se agachan con cada bombo, como en la música de club)
    this.padBus = c.createGain(); this.padBus.connect(this.bus);
    // eco para melodías
    this.delay = c.createDelay(1.0); this.delayFb = c.createGain(); this.delayFb.gain.value = 0.32;
    this.delayOut = c.createGain(); this.delayOut.gain.value = 0.28;
    const dlp = c.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
    this.delay.connect(dlp); dlp.connect(this.delayFb); this.delayFb.connect(this.delay); dlp.connect(this.delayOut); this.delayOut.connect(this.bus);
    // guitarra distorsionada
    this.gtrIn = c.createGain();
    const sh = c.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 6) * 0.9; }
    sh.curve = curve; sh.oversample = '2x';
    const g1 = c.createBiquadFilter(); g1.type = 'highpass'; g1.frequency.value = 90;
    const g2 = c.createBiquadFilter(); g2.type = 'lowpass'; g2.frequency.value = 3200;
    const g3 = c.createBiquadFilter(); g3.type = 'peaking'; g3.frequency.value = 800; g3.gain.value = -4;
    this.gtrOut = c.createGain(); this.gtrOut.gain.value = 0.2;
    this.gtrIn.connect(sh); sh.connect(g1); g1.connect(g2); g2.connect(g3); g3.connect(this.gtrOut); this.gtrOut.connect(this.bus);
    return true;
  },

  setOn(v) {
    this.on = v;
    try { localStorage.setItem('mh_music', v ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    if (!v) this.stop(); else if (this.want) this.play(this.want, true);
  },

  // empieza la canción de un mundo (o '_menu'); si ya suena, no la reinicia
  play(id, force) {
    this.want = id;
    if (!this.on) return;
    if (!this._build()) return;
    if (!force && this.song && this.song.id === id && this.timer) return;
    const cfg = MUSIC_STAGE[id] || MUSIC_STAGE.calle;
    const c = Sfx.ctx;
    this._halt();
    this.song = this._compose(id, cfg);
    this.step = 0; this.nextT = c.currentTime + 0.12;
    const g = this.bus.gain; g.cancelScheduledValues(c.currentTime);
    g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(this.ducked ? this.vol * 0.3 : this.vol, c.currentTime + 0.6);
    this.timer = setInterval(() => this._tick(), 25);
  },
  _halt() { if (this.timer) clearInterval(this.timer); this.timer = null; },
  stop() {
    this._halt(); this.song = null;
    if (this.bus) { const c = Sfx.ctx, g = this.bus.gain; g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(0, c.currentTime + 0.3); }
  },
  // más bajo en la pausa
  duck(on) {
    this.ducked = on;
    if (!this.bus || !this.song) return;
    const c = Sfx.ctx, g = this.bus.gain;
    g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime);
    g.linearRampToValueAtTime(on ? this.vol * 0.3 : this.vol, c.currentTime + 0.25);
  },

  _tick() {
    const c = Sfx.ctx;
    if (!c || !this.song) return;
    if (c.state !== 'running') { this.nextT = c.currentTime + 0.1; return; }
    if (this.nextT < c.currentTime - 0.5) this.nextT = c.currentTime + 0.05;   // la pestaña estuvo parada
    while (this.nextT < c.currentTime + 0.14) {
      this._play(this.step, this.nextT);
      this.nextT += this.song.sd; this.step++;
    }
  },

  // ---------- composición (todo sale de la semilla) ----------
  _compose(id, cfg) {
    let s = cfg.seed * 9973 + 17;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const pick = a => a[Math.floor(rnd() * a.length)];
    const sc = MUSIC_SCALES[cfg.scale];
    const prog = pick(MUSIC_PROG[cfg.style]);
    const note = (deg, oct) => cfg.root + sc[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + (oct || 0));
    const chordOf = deg => [note(deg), note(deg + 2), note(deg + 4)];
    // motivo de melodía: 2 compases de 16 pasos, grados de la escala (null = silencio)
    const motif = [];
    let d = pick([0, 2, 4, 7]);
    for (let i = 0; i < 32; i++) {
      const strong = i % 4 === 0;
      if (rnd() < (strong ? 0.85 : cfg.style === 'rock' ? 0.35 : 0.45)) { d += pick([-2, -1, -1, 1, 1, 2, 0, 3, -3]); d = Math.max(-2, Math.min(9, d)); motif.push(d); }
      else motif.push(null);
    }
    // bajo de techno: qué semicorcheas suenan
    const bassMask = [];
    for (let i = 0; i < 16; i++) bassMask.push(i % 4 === 0 ? 0 : (rnd() < 0.72 ? (rnd() < 0.25 ? 2 : 1) : 0));
    const hatMask = []; for (let i = 0; i < 16; i++) hatMask.push(i % 4 === 2 ? 2 : (rnd() < 0.45 ? 1 : 0));
    const stabSteps = [pick([3, 6, 7, 10]), pick([11, 14, 15])];
    const kickExtra = pick([[10], [6, 10], [7], [10, 14]]);
    return { id, cfg, prog, note, chordOf, motif, bassMask, hatMask, stabSteps, kickExtra, sd: 60 / cfg.bpm / 4, arpDir: rnd() < 0.5 ? 1 : -1 };
  },

  // ---------- un paso (semicorchea) ----------
  _play(i, t) {
    const S = this.song, cfg = S.cfg;
    const st = i % 16, bar = Math.floor(i / 16), part = bar % 16;   // canción de 16 compases
    const deg = S.prog[bar % 4];
    const heat = this.heat;
    // secciones: 0-3 entrada · 4-11 todo · 12-13 parón · 14-15 subida
    const intro = part < 4, brk = part === 12 || part === 13, build = part >= 14;
    const full = !intro && !brk;
    const lead = (full && (part >= 8 || heat > 0.4)) || (cfg.chill && part >= 4 && !brk);
    if (cfg.style === 'techno') this._techno(S, st, part, deg, t, intro, brk, build, full, lead, heat);
    else if (cfg.style === 'electro') this._electro(S, st, part, deg, t, intro, brk, build, full, lead, heat);
    else this._rock(S, st, part, deg, t, intro, brk, build, full, lead, heat);
  },

  _techno(S, st, part, deg, t, intro, brk, build, full, lead, heat) {
    const n = S.note, sd = S.sd;
    if (!brk && st % 4 === 0) { this.kick(t, 1); this._pump(t, sd * 4); }
    if (!brk && !intro && (st === 4 || st === 12)) this.clap(t, 0.5);
    if (build && part === 15 && st >= 8) this.snare(t, 0.25 + (st - 8) * 0.04);
    if (S.hatMask[st] === 2) this.hat(t, 0.16, true);
    else if (S.hatMask[st] === 1 && (!intro || st % 2 === 0)) this.hat(t, 0.08 + heat * 0.05);
    if (heat > 0.6 && st % 2 === 1) this.hat(t, 0.05);
    // bajo rodante con el filtro que se abre y se cierra a lo largo de la canción
    if (!intro || part >= 2) {
      const m = S.bassMask[st];
      if (m) {
        const sweep = 260 + 900 * (0.5 + 0.5 * Math.sin((part * 16 + st) / 256 * Math.PI * 2)) + heat * 700;
        this.bass(t, midiHz(n(deg, -1) + (m === 2 ? 12 : 0)), sd * 0.9, 0.3, sweep, 'sawtooth');
      }
    }
    // acorde corto (stab) con eco
    if ((full || brk) && S.stabSteps.includes(st)) this.stab(t, S.chordOf(deg).map(x => midiHz(x + 12)), sd * 1.5, brk ? 0.11 : 0.08);
    if (brk && st === 0) this.pad(t, S.chordOf(deg).map(x => midiHz(x + 12)), sd * 16, 0.06);
    // arpegio hipnótico
    if (lead) {
      const ch = S.chordOf(deg), k = (st * (S.arpDir > 0 ? 1 : 3)) % 4;
      const nn = k === 3 ? ch[0] + 12 : ch[k];
      this.pluck(t, midiHz(nn + 12), sd * 0.8, 0.07, 'square', 2400 + heat * 2000);
    }
    if (st === 0 && part % 4 === 0 && !brk) this.crash(t, 0.12);
  },

  _electro(S, st, part, deg, t, intro, brk, build, full, lead, heat) {
    const n = S.note, sd = S.sd, chill = S.cfg.chill;
    if (!brk && st % 4 === 0 && !(chill && part < 2)) { this.kick(t, chill ? 0.75 : 0.95); this._pump(t, sd * 4); }
    if (!brk && !intro && (st === 4 || st === 12)) (chill ? this.snare : this.clap).call(this, t, chill ? 0.22 : 0.45);
    if (st % 4 === 2) this.hat(t, chill ? 0.08 : 0.13, !chill);
    else if (!intro && st % 2 === 1) this.hat(t, 0.05);
    if (build && part === 15 && st % 2 === 0) this.snare(t, 0.2 + st * 0.02);
    // bajo a contratiempo y acordes largos
    if (!(intro && part < 2) && (st % 4 === 2 || (st === 15 && !chill))) this.bass(t, midiHz(n(deg, -1)), sd * 1.6, 0.3, 700 + heat * 600, 'square');
    if (st === 0) this.pad(t, S.chordOf(deg).map(x => midiHz(x + 12)), sd * 16, chill ? 0.07 : 0.055);
    // arpegio y melodía
    if (full && st % 2 === 0) {
      const ch = S.chordOf(deg), k = (st / 2) % 4;
      this.pluck(t, midiHz((k === 3 ? ch[1] + 12 : ch[k]) + 24), sd * 1.2, 0.045, 'triangle', 3000);
    }
    if (lead) {
      const m = S.motif[(part % 2) * 16 + st];
      if (m !== null) this.pluck(t, midiHz(n(m, 1)), sd * 1.8, 0.075, 'sawtooth', 2200 + heat * 1500, true);
    }
    if (st === 0 && part % 4 === 0 && !brk && !chill) this.crash(t, 0.1);
  },

  _rock(S, st, part, deg, t, intro, brk, build, full, lead, heat) {
    const n = S.note, sd = S.sd;
    const chorus = part >= 8 && part < 12;
    // batería
    if (!brk) {
      if (st === 0 || st === 8 || S.kickExtra.includes(st)) this.kick(t, 1);
      if (st === 4 || st === 12) this.snare(t, 0.55);
      if (st % 2 === 0) this.hat(t, chorus ? 0.1 : 0.12, chorus);
      if (st === 0 && (part % 4 === 0 || part === 14)) this.crash(t, 0.22);
    } else if (st % 4 === 0) this.hat(t, 0.08);
    if (build && part === 15 && st >= 4) this.snare(t, 0.25 + (st - 4) * 0.03);
    if (heat > 0.6 && !brk && st % 2 === 1) this.kick(t, 0.5);
    // bajo en corcheas
    if (!intro || part >= 2) { if (st % 2 === 0 && !brk) this.bass(t, midiHz(n(deg, -1)), sd * 1.8, 0.32, 900, 'sawtooth'); }
    // guitarra: rasgueo apagado en la estrofa, acordes abiertos en el estribillo
    const r = n(deg, -1);
    if (brk) { if (st === 0) { this.guitar(t, r, sd * 15, 0.42, false); this.bass(t, midiHz(r), sd * 14, 0.22, 500, 'sawtooth'); } }
    else if (chorus) { if (st === 0 || st === 6 || st === 10) this.guitar(t, r, sd * (st === 0 ? 6 : 4), 0.5, false); }
    else if (st % 2 === 0) this.guitar(t, r, sd * 0.9, 0.38, true);
    // solo de guitarra (melodía con distorsión, una octava arriba)
    if (lead && chorus) {
      const m = S.motif[(part % 2) * 16 + st];
      if (m !== null) this.gtrLead(t, n(m, 1), sd * 1.9, 0.18);
    }
  },

  // ---------- instrumentos ----------
  _pump(t, len) {   // los acordes bajan con el bombo
    const g = this.padBus.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(0.35, t); g.linearRampToValueAtTime(1, t + len * 0.6);
  },
  _env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  },
  kick(t, v) {
    const c = Sfx.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    this._env(g, t, 0.002, 0.95 * v, 0.32);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.34);
  },
  _noise(t, dur, type, freq, v, q, dest) {
    const c = Sfx.ctx, src = c.createBufferSource(); src.buffer = Sfx.noiseBuf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = c.createGain(); this._env(g, t, 0.001, v, dur);
    src.connect(f); f.connect(g); g.connect(dest || this.bus);
    src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
  },
  hat(t, v, open) { this._noise(t, open ? 0.16 : 0.04, 'highpass', 7500, v); },
  snare(t, v) {
    this._noise(t, 0.16, 'bandpass', 1900, v, 0.8);
    const c = Sfx.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
    this._env(g, t, 0.001, v * 0.6, 0.1); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.12);
  },
  clap(t, v) { for (let k = 0; k < 3; k++) this._noise(t + k * 0.011, k === 2 ? 0.14 : 0.02, 'bandpass', 1300, v, 1.2); },
  crash(t, v) { this._noise(t, 1.1, 'highpass', 5000, v); },
  bass(t, hz, dur, v, cut, type) {
    const c = Sfx.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = hz;
    f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(cut * 2.2, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, cut * 0.5), t + dur);
    this._env(g, t, 0.004, v, dur + 0.04);
    o.connect(f); f.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.06);
  },
  _voice(t, hz, dur, v, type, cut, dest, a, detune) {
    const c = Sfx.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = hz; if (detune) o.detune.value = detune;
    f.type = 'lowpass'; f.frequency.value = cut;
    this._env(g, t, a, v, dur);
    o.connect(f); f.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return g;
  },
  stab(t, hzs, dur, v) {
    for (const hz of hzs) { const g = this._voice(t, hz, dur, v, 'sawtooth', 1800, this.padBus, 0.004, 7); g.connect(this.delay); }
  },
  pad(t, hzs, dur, v) {
    for (const hz of hzs) for (const dt of [-9, 9]) this._voice(t, hz, dur, v * 0.7, 'sawtooth', 1100, this.padBus, dur * 0.25, dt);
  },
  pluck(t, hz, dur, v, type, cut, echo) {
    const g = this._voice(t, hz, dur, v, type, cut, this.bus, 0.004);
    if (echo || type === 'square') g.connect(this.delay);
  },
  guitar(t, root, dur, v, mute) {
    const c = Sfx.ctx;
    for (const iv of [0, 7, 12]) {
      for (const dt of [-6, 6]) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sawtooth'; o.frequency.value = midiHz(root + iv + 12); o.detune.value = dt;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.33, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (mute ? Math.min(dur, 0.12) : dur));
        o.connect(g); g.connect(this.gtrIn); o.start(t); o.stop(t + dur + 0.05);
      }
    }
  },
  gtrLead(t, nn, dur, v) {
    const c = Sfx.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(midiHz(nn + 12) * 0.985, t); o.frequency.linearRampToValueAtTime(midiHz(nn + 12), t + 0.04);
    const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.5; vg.gain.value = 6; vib.connect(vg); vg.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.gtrIn); g.connect(this.delay);
    o.start(t); o.stop(t + dur + 0.05); vib.start(t); vib.stop(t + dur + 0.05);
  },
};
