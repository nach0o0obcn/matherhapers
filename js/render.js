// ============================================================
//  Dibujo: luchadores (por código), escenario, efectos y HUD
// ============================================================
'use strict';

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---------- Poses (mirando a la derecha, origen = pies) ----------
const BASE = {
  idle:   { hip: [0, -32], sh: [2, -54], hd: [3, -63], fk: [8, -16], ff: [11, 0], bk: [-6, -16], bf: [-11, 0], fe: [11, -42], fh: [18, -49], be: [4, -41], bh: [10, -47] },
  crouch: { hip: [0, -19], sh: [5, -37], hd: [7, -46], fk: [12, -13], ff: [10, 0], bk: [-8, -9], bf: [-13, 0], fe: [13, -30], fh: [17, -38], be: [6, -29], bh: [11, -36] },
  jump:   { hip: [0, -34], sh: [2, -55], hd: [3, -64], fk: [10, -26], ff: [5, -14], bk: [-4, -24], bf: [-11, -15], fe: [10, -47], fh: [15, -55], be: [2, -46], bh: [8, -53] },
  hit:    { hip: [-2, -31], sh: [-7, -52], hd: [-10, -60], fk: [7, -15], ff: [10, 0], bk: [-8, -16], bf: [-12, 0], fe: [-2, -44], fh: [6, -40], be: [-12, -44], bh: [-18, -50] },
  lie:    { hip: [-4, -4], sh: [-24, -4], hd: [-33, -6], fk: [6, -7], ff: [18, -3], bk: [5, -4], bf: [18, -2], fe: [-20, -2], fh: [-12, -1], be: [-26, -9], bh: [-34, -3] },
  fall:   { hip: [0, -26], sh: [-16, -36], hd: [-24, -41], fk: [8, -32], ff: [17, -26], bk: [6, -26], bf: [15, -20], fe: [-14, -42], fh: [-8, -48], be: [-18, -28], bh: [-25, -22] },
  kick:   { hip: [-2, -33], sh: [-6, -53], hd: [-7, -62], fk: [12, -37], ff: [29, -46], bk: [-4, -16], bf: [-6, 0], fe: [2, -46], fh: [8, -52], be: [-10, -44], bh: [-14, -38] },
  ckick:  { hip: [-4, -15], sh: [-2, -33], hd: [-1, -42], fk: [14, -7], ff: [32, -3], bk: [-10, -8], bf: [-14, 0], fe: [6, -27], fh: [12, -33], be: [-8, -24], bh: [-14, -12] },
  special:{ hip: [-1, -31], sh: [4, -52], hd: [5, -61], fk: [9, -16], ff: [14, 0], bk: [-8, -15], bf: [-15, 0], fe: [13, -48], fh: [24, -48], be: [11, -44], bh: [22, -44] },
};
const mod = (base, over) => Object.assign({}, BASE[base], over);
const POSE = Object.assign({}, BASE, {
  punch:  mod('idle',   { sh: [5, -54], hd: [6, -63], fe: [14, -54], fh: [27, -56], be: [0, -46], bh: [4, -51] }),
  cpunch: mod('crouch', { fe: [16, -35], fh: [27, -37] }),
  jpunch: mod('jump',   { fe: [12, -45], fh: [23, -39] }),
  jkick:  mod('jump',   { fk: [12, -25], ff: [26, -19], bk: [-6, -27], bf: [-12, -21] }),
  windup: mod('idle',   { sh: [0, -53], fe: [-2, -46], fh: [-8, -44], be: [-4, -44], bh: [-10, -42] }),
  block:  mod('idle',   { sh: [0, -53], hd: [1, -62], fe: [11, -52], fh: [12, -64], be: [8, -50], bh: [14, -60] }),
  cblock: mod('crouch', { fe: [12, -36], fh: [14, -46], be: [9, -34], bh: [15, -44] }),
  win:    mod('idle',   { sh: [1, -55], hd: [2, -64], be: [-3, -66], bh: [-1, -80], fe: [10, -44], fh: [6, -36] }),
});
const JOINTS = Object.keys(BASE.idle);

function lerpPose(a, b, k) {
  const o = {};
  for (const j of JOINTS) o[j] = [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k];
  return o;
}

function getPose(f, clock) {
  const s = f.state;
  if (s === 'attack') {
    const a = ATTACKS[f.attack];
    const air = f.attack === 'jpunch' || f.attack === 'jkick';
    const crouch = f.attack === 'cpunch' || f.attack === 'ckick';
    const rest = POSE[air ? 'jump' : crouch ? 'crouch' : 'idle'];
    const ext = POSE[f.attack];
    if (f.attack === 'special') {
      if (f.t < a.startup) return lerpPose(rest, POSE.windup, Math.min(1, f.t / 6));
      return lerpPose(ext, rest, Math.max(0, (f.t - a.startup - 6) / a.recovery));
    }
    if (f.t < a.startup) return lerpPose(rest, ext, f.t / a.startup * 0.6);
    if (f.t < a.startup + a.active) return ext;
    return lerpPose(ext, rest, (f.t - a.startup - a.active) / a.recovery);
  }
  if (s === 'super') {
    const sp = f.superPose || 'idle';
    if (sp === 'punchloop') return Math.floor(f.t / 4) % 2 ? POSE.punch : POSE.special;
    return POSE[sp] || POSE.idle;
  }
  if (s === 'hitstun') return f.air ? POSE.fall : POSE.hit;
  if (s === 'blockstun') return f.holdDown ? POSE.cblock : POSE.block;
  if (s === 'down' || s === 'ko') return f.air ? POSE.fall : POSE.lie;
  if (s === 'getup') return POSE.crouch;
  if (s === 'jump') return POSE.jump;
  if (s === 'win') {
    const p = lerpPose(POSE.idle, POSE.win, Math.min(1, f.t / 10));
    p.bh = [p.bh[0], p.bh[1] + Math.sin(clock * 0.2) * 2];
    return p;
  }
  if (s === 'crouch') return f.holdBack ? POSE.cblock : POSE.crouch;
  // idle / walk
  const p = lerpPose(POSE.idle, POSE.idle, 0);
  const bob = Math.sin(Math.floor(clock / 5) * 0.45 + f.side) * 1.2;
  for (const j of ['sh', 'hd', 'fe', 'fh', 'be', 'bh']) p[j][1] += bob;
  p.hip[1] += bob * 0.5;
  if (s === 'walk') {
    const ph = Math.floor(f.t / 3) * 0.72 * Math.sign(f.vx) * f.facing;
    const sw = Math.sin(ph) * 6;
    p.ff[0] += sw; p.fk[0] += sw * 0.5; p.ff[1] -= Math.max(0, Math.cos(ph)) * 3;
    p.bf[0] -= sw; p.bk[0] -= sw * 0.5; p.bf[1] -= Math.max(0, -Math.cos(ph)) * 3;
  }
  return p;
}

// ---------- Dibujo del luchador ----------
// ---------- Caras (fotos recortadas + variantes) ----------
// <cara>.png normal · <cara>_hit.png golpeado (rojo) · <cara>_ko.png K.O. (gris)
const FACES = {};
// Sólo se estilizan los retratos ya incluidos con el juego. Los originales no se modifican.
const ARCADE_FACES = Object.create(null);
const FaceArt = {
  arcade: (() => { try { return localStorage.getItem('mh_face_art') !== 'photo'; } catch { return true; } })(),
  toggle() {
    this.arcade = !this.arcade;
    try { localStorage.setItem('mh_face_art', this.arcade ? 'arcade' : 'photo'); } catch { /* sin almacenamiento */ }
  },
  get(id) { return (this.arcade && ARCADE_FACES[id]) || FACES[id]; }
};

function makeArcadeFace(img) {
  // Cuadrícula fija para que las facciones se lean tanto en una miniatura como ampliadas.
  const n = 54, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, n, n);
  const frame = g.getImageData(0, 0, n, n);
  const raw = new Uint8ClampedArray(frame.data), out = frame.data;
  const has = (x, y) => x >= 0 && x < n && y >= 0 && y < n && raw[(y * n + x) * 4 + 3] >= 100;
  const luma = (i) => .2126 * raw[i] + .7152 * raw[i + 1] + .0722 * raw[i + 2];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    if (!has(x, y)) {
      // Sombra de silueta pixelada, sin alterar el recorte de los rasgos.
      if (has(x + 1, y) || has(x - 1, y) || has(x, y - 1) || has(x, y + 1)) {
        out[i] = 28; out[i + 1] = 22; out[i + 2] = 49; out[i + 3] = 255;
      } else out[i + 3] = 0;
      continue;
    }
    const l = luma(i);
    const clean = clamp((l - 128) * 1.10 + 134, 12, 249);
    const base = Math.round(clean / 19) * 19;
    const edge = has(x + 1, y) && has(x, y + 1)
      ? Math.max(luma(i + 4) - l, luma(i + n * 4) - l)
      : 0;
    for (let ch = 0; ch < 3; ch++) {
      const hue = (raw[i + ch] - l) * .93;
      const accent = ch === 0 ? (l > 100 ? 6 : 1) : ch === 2 ? (l < 104 ? 8 : -4) : 0;
      out[i + ch] = clamp(Math.round((base + hue + accent - (edge > 36 ? 13 : 0)) / 9) * 9, 0, 255);
    }
    out[i + 3] = 255;
  }
  g.putImageData(frame, 0, 0);
  return c;
}

function preloadFaces() {
  const ids = new Set();
  CHARACTERS.forEach(c => { ids.add(c.face); ids.add(c.face + '_hit'); ids.add(c.face + '_ko'); if (c.faceWin) ids.add(c.faceWin); });
  return Promise.all([...ids].map(id => new Promise(res => {
    const img = new Image();
    img.onload = () => {
      FACES[id] = img;
      try { ARCADE_FACES[id] = makeArcadeFace(img); } catch { /* file:// puede impedir leer el lienzo */ }
      res();
    };
    img.onerror = () => res();
    img.src = `img/caras/${id}.png?v=${GAME.version}`;
  })));
}

function fighterColors(f) {
  const d = f.def;
  if (f.powered && d.alter && d.alter.colors) return Object.assign({}, d.colors, d.alter.colors);
  return d.colors;
}

// ---------- Cara de foto con rig (estilo recortable) ----------
// La boca se abre bajando la mandíbula recortada, los ojos parpadean y se agrandan.
const TALK_SEQ = [0, 0.85, 0.35, 1, 0.15, 0.7, 0.5, 0, 0.9, 0.3];
function talkOpen(f, clock) { return TALK_SEQ[(Math.floor(clock / 4) + (f.side || 0) * 3) % TALK_SEQ.length]; }
function isTalking(f, clock) { return f.talk > 0 || (f.talkFrame !== undefined && clock - f.talkFrame <= 2); }

// Qué cara y qué gesto poner según lo que esté haciendo
function faceExpression(f, clock, portrait) {
  const d = f.def, s = f.state;
  const seed = (d.id || '').length * 37 + (f.side || 0) * 101;
  const e = { img: d.face, rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, brows: null, xeyes: false, dizzy: false, open: 0, blink: 0, wide: 0 };
  if ((clock + seed * 13) % 210 < 5) e.blink = 1;
  if (portrait) { if (isTalking(f, clock)) e.open = talkOpen(f, clock); return e; }
  if (s === 'ko' || (s === 'down' && f.lying)) {
    e.img = d.face + '_ko'; e.xeyes = s === 'ko'; e.dizzy = s === 'down'; e.open = 0.55; e.blink = 0;
  } else if (s === 'down' || s === 'hitstun' || f.flash > 0) {
    e.img = d.face + '_hit'; e.rot = -0.28; e.sx = 1.06; e.sy = 0.9; e.dx = -2; e.brows = 'pain'; e.open = 0.8; e.wide = 1; e.blink = 0;
  } else if (s === 'blockstun') {
    e.rot = -0.12; e.brows = 'pain'; e.dx = -1; e.open = 0.15; e.blink = 1;
  } else if (s === 'attack' || s === 'super') {
    const a = ATTACKS[f.attack];
    const active = s === 'super' || (a && f.t >= a.startup && f.t < a.startup + a.active + 4);
    e.brows = 'angry';
    if (active) { e.rot = 0.16; e.sx = e.sy = 1.1; e.dx = 2; e.open = 1; e.wide = 0.5; e.blink = 0; }
    else { e.rot = -0.06; e.open = 0.1; }
  } else if (s === 'win') {
    if (d.faceWin && FACES[d.faceWin]) e.img = d.faceWin;
    const b = Math.abs(Math.sin(clock * 0.15));
    e.sy = 1 + b * 0.06; e.dy = -b * 2; e.rot = Math.sin(clock * 0.1) * 0.08;
  } else if (s === 'jump') {
    e.rot = f.vy < 0 ? -0.1 : 0.12; e.open = f.vy < 0 ? 0.35 : 0;
  } else if (s === 'walk') {
    e.rot = Math.sin(Math.floor(f.t / 3) * 0.72) * 0.06;
  } else if (s === 'transform') {
    e.brows = 'angry'; e.sx = e.sy = 1.08; e.wide = 1; e.blink = 0;
  } else if (s === 'getup') {
    e.img = d.face + '_hit'; e.rot = 0.1; e.open = 0.3;
  }
  if (isTalking(f, clock) && s !== 'ko') e.open = Math.max(e.open * 0.3, talkOpen(f, clock));
  if (f.powered && !e.brows && s !== 'win') e.brows = 'angry';
  if (!FACES[e.img]) e.img = d.face;
  return e;
}

// color de piel de la foto (para los párpados)
const SKIN = {};
function faceSkin(id, img, rig) {
  const key = (img === FACES[id] ? 'photo:' : 'arcade:') + id;
  if (key in SKIN) return SKIN[key];
  SKIN[key] = null;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64);
    let r = 0, gg = 0, b = 0, n = 0;
    for (const ev of rig.eyes) {
      const px = g.getImageData(Math.round(ev[0] * 64) - 2, Math.round((ev[1] + 0.1) * 64) - 1, 4, 3).data;
      for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 200) continue; r += px[i]; gg += px[i + 1]; b += px[i + 2]; n++; }
    }
    if (n) SKIN[key] = `rgb(${(r / n) | 0},${(gg / n) | 0},${(b / n) | 0})`;
  } catch (err) { /* file:// no deja leer píxeles */ }
  return SKIN[key];
}

// Dibuja la cabeza de foto centrada en (0,0) con tamaño fs
function drawPhotoHead(ctx, id, fs, e, fallbackSkin) {
  const img = FaceArt.get(id);
  if (!img) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = img === FACES[id];
  const rig = rigFor(id);
  const P = (u, v) => [(u - 0.5) * fs, (v - 0.5) * fs];
  const [mx, my] = P(rig.mouth[0], rig.mouth[1]);
  const mw = rig.mw * fs;
  const gap = rig.noJaw ? 0 : e.open * fs * (img === FACES[id] ? .17 : .105);
  // sombra de recortable de papel
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(1, 1.4, fs * 0.47, fs * 0.49, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(img, -fs / 2, -fs / 2, fs, fs);
  if (gap > 0.4) {
    // mejillas estiradas (color de piel) y hueco de la boca
    ctx.fillStyle = faceSkin(id, img, rig) || fallbackSkin;
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.5, fs * 0.3, gap * 0.5 + 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a0808';
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.5, mw * 0.5, gap * 0.5 + 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8323c';
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.85, mw * 0.3, gap * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2ede4';
    ctx.fillRect(mx - mw * 0.36, my - 0.2, mw * 0.72, Math.min(1.8, gap * 0.3));
    // la mandíbula baja (trozo recortado de la propia foto)
    ctx.save();
    ctx.beginPath(); ctx.ellipse(mx, my + gap, fs * 0.33, fs * 0.6, 0, 0, Math.PI); ctx.closePath(); ctx.clip();
    ctx.drawImage(img, -fs / 2, -fs / 2 + gap, fs, fs);
    ctx.restore();
    // borde de papel en el corte
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(mx - fs * 0.33, my + gap); ctx.lineTo(mx + fs * 0.33, my + gap); ctx.stroke();
  }
  if (!rig.shades) {
    // ojos muy abiertos (susto, golpe)
    if (e.wide > 0) for (const ev of rig.eyes) {
      const [ex, ey] = P(ev[0], ev[1]);
      const r = fs * 0.085, k = 1 + 0.38 * e.wide;
      const sw = (r * 2 / fs) * img.width;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex, ey, r * k, r * k * 0.82, 0, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(img, ev[0] * img.width - sw / 2, ev[1] * img.height - sw / 2, sw, sw, ex - r * k, ey - r * k, r * 2 * k, r * 2 * k);
      ctx.restore();
    }
    // parpadeo
    if (e.blink > 0.5) {
      const skin = faceSkin(id, img, rig) || fallbackSkin;
      for (const ev of rig.eyes) {
        const [ex, ey] = P(ev[0], ev[1]);
        const rx = fs * 0.08, ry = fs * 0.05;
        ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(ex - rx * 0.9, ey); ctx.quadraticCurveTo(ex, ey + ry * 0.8, ex + rx * 0.9, ey); ctx.stroke();
      }
    }
  }
  ctx.restore();
  return true;
}

// Aura de modo súper (detrás del cuerpo)
function drawAura(ctx, f, clock, col) {
  const h = 92 * f.def.build.h;
  ctx.save();
  for (let layer = 0; layer < 2; layer++) {
    ctx.globalAlpha = layer ? 0.55 : 0.28;
    ctx.fillStyle = layer ? '#ffffff' : col;
    const sc = layer ? 0.62 : 1;
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI;
      const flick = 1 + 0.18 * Math.sin(clock * 0.5 + i * 2.1) + (i % 2 ? 0.22 : 0);
      ctx.lineTo(Math.cos(a) * 28 * sc * flick, -h * 0.45 + Math.sin(a) * h * 0.62 * sc * flick);
    }
    ctx.lineTo(26 * sc, 2); ctx.lineTo(-26 * sc, 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

const HEAD_SIZE = 44;

function drawFighter(ctx, f, clock, opts = {}) {
  const def = f.def;
  const style = def.style || 'suit';
  const flash = f.flash > 0 && !opts.portrait;
  const C = flash
    ? { skin: '#fff', jacket: '#fff', shirt: '#fff', tie: '#fff', pants: '#fff', shoes: '#fff', stripe: '#fff' }
    : (opts.colors || fighterColors(f));
  const p = opts.pose || getPose(f, clock);
  const sx = def.build.w, sy = def.build.h;
  const P = j => [p[j][0] * sx, p[j][1] * sy];
  const powered = f.powered && !opts.portrait;

  ctx.save();
  ctx.translate(Math.round(f.x * 2) / 2, Math.round(f.y * 2) / 2);
  ctx.scale(f.facing, 1);
  // aplastar y estirar
  if (!opts.portrait) {
    const atk = f.state === 'attack' && ATTACKS[f.attack];
    const activeAtk = atk && f.t >= atk.startup && f.t < atk.startup + atk.active + 2;
    if (f.squash > 0) { const k = f.squash / 7; ctx.scale(1 + 0.14 * k, 1 - 0.14 * k); }
    else if (activeAtk) ctx.scale(1.07, 0.97);
    else if (atk && f.t < atk.startup) ctx.scale(0.96, 1.03);
    else if (f.state === 'jump' && f.vy < -2.5) ctx.scale(0.93, 1.07);
    else if (f.state === 'hitstun' && f.t < 4) ctx.scale(0.92, 1.04);
  }
  if (opts.alpha) ctx.globalAlpha = opts.alpha;
  if (f.invuln > 0 && f.state === 'idle' && Math.floor(clock / 3) % 2) ctx.globalAlpha = 0.5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  const lying = (f.state === 'down' || f.state === 'ko') && !f.air;
  if (powered && !lying) drawAura(ctx, f, clock, def.aura);

  // --- utilidades de "papel recortado": relleno plano + borde oscuro ---
  const OUT = c => (flash ? '#cfcfcf' : shade(c, -0.69));
  const back = c => (flash ? c : shade(c, -0.22));
  const path = pts => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  const seg = (pts, col, w, outline = true) => {
    if (outline) { ctx.strokeStyle = OUT(col); ctx.lineWidth = w + 2.3; path(pts); ctx.stroke(); }
    ctx.strokeStyle = col; ctx.lineWidth = w; path(pts); ctx.stroke();
    if (outline && w > 5 && !flash && !opts.ghost) {
      const high = pts.map(([x, y]) => [x - .85, y - 1.15]);
      ctx.strokeStyle = shade(col, .23); ctx.lineWidth = Math.max(.8, w * .17);
      path(high); ctx.stroke();
    }
  };
  const disc = (pt, r, col, outline = true) => {
    if (outline) { ctx.fillStyle = OUT(col); ctx.beginPath(); ctx.arc(pt[0], pt[1], r + 0.75, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2); ctx.fill();
  };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const lw = sx;
  const stripe = C.stripe || '#ffffff';
  const shortSleeve = style === 'tshirt' || style === 'stripes';

  // manopla con pulgar
  const mitten = (h, e, col) => {
    const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    const th = [h[0] + Math.cos(ang - 1.4) * 3.6 * lw, h[1] + Math.sin(ang - 1.4) * 3.6 * lw];
    disc(th, 1.7 * lw, col);
    disc(h, 4 * lw, col);
  };
  const arm = (s, e, h, isBack) => {
    const col = isBack ? back(C.jacket) : C.jacket;
    const skin = isBack ? back(C.skin) : C.skin;
    if (shortSleeve) {
      seg([lerp(s, e, 0.6), e, h], skin, 5 * lw);
      seg([s, lerp(s, e, 0.7)], col, 7 * lw);
    } else {
      seg([s, e, h], col, 7.4 * lw);
      if (style === 'chandal' && !flash) seg([s, e, lerp(e, h, 0.8)], isBack ? back(stripe) : stripe, 1.1 * lw, false);
      if (style === 'suit' && !def.noJacket && !flash) seg([lerp(h, e, 0.3), lerp(h, e, 0.16)], isBack ? back(C.shirt) : C.shirt, 6.4 * lw, false);
    }
    mitten(h, e, skin);
  };
  const leg = (k, ft, isBack) => {
    const col = isBack ? back(C.pants) : C.pants;
    seg([P('hip'), k, ft], col, 9.2 * lw);
    if (style === 'chandal' && !flash) seg([P('hip'), k, lerp(k, ft, 0.85)], isBack ? back(stripe) : stripe, 1.1 * lw, false);
    // zapato ovalado
    const sc = isBack ? back(C.shoes) : C.shoes;
    const cx = ft[0] + 2.6 * sx, cy = ft[1] - 2.2;
    ctx.fillStyle = OUT(sc); ctx.beginPath(); ctx.ellipse(cx, cy, 6.4 * sx, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sc; ctx.beginPath(); ctx.ellipse(cx, cy, 5.6 * sx, 2.9, 0, 0, Math.PI * 2); ctx.fill();
  };

  const hip = P('hip'), sh = P('sh'), hd = P('hd');
  const fs = HEAD_SIZE, fcx = hd[0] + 1, fcy = hd[1] - 11;

  // eje del torso (sirve también tumbado)
  let ux = sh[0] - hip[0], uy = sh[1] - hip[1];
  const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
  const nx = -uy, ny = ux;   // perpendicular (hacia delante si está de pie)
  const w1 = 11 * sx, w2 = 13 * sx;
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(sh[0] - nx * w1, sh[1] - ny * w1);
    ctx.quadraticCurveTo(sh[0] + ux * 7, sh[1] + uy * 7, sh[0] + nx * w1, sh[1] + ny * w1);
    ctx.lineTo(hip[0] + nx * w2, hip[1] + ny * w2 - uy * 0 + 0);
    ctx.quadraticCurveTo(hip[0] - ux * 6, hip[1] - uy * 6, hip[0] - nx * w2, hip[1] - ny * w2);
    ctx.closePath();
  };
  const at = (k, off = 0) => [hip[0] + (sh[0] - hip[0]) * k + nx * off, hip[1] + (sh[1] - hip[1]) * k + ny * off];

  arm(sh, P('be'), P('bh'), true);
  leg(P('bk'), P('bf'), true);
  // capucha (detrás de la cabeza)
  if (style === 'hoodie' && !lying) {
    ctx.fillStyle = OUT(C.jacket); ctx.beginPath(); ctx.ellipse(fcx - 8, fcy + 7, 14, 15, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = back(C.jacket); ctx.beginPath(); ctx.ellipse(fcx - 8, fcy + 7, 13, 14, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  leg(P('fk'), P('ff'), false);

  // torso de papel
  torsoPath(); ctx.fillStyle = OUT(C.jacket); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT(C.jacket); ctx.stroke();
  ctx.fillStyle = C.jacket; ctx.fill();
  if (!flash && !opts.ghost) {
    ctx.save(); torsoPath(); ctx.clip();
    if (style === 'suit') {
      if (!def.noJacket) {
        // camisa en V y solapas
        ctx.fillStyle = C.shirt;
        ctx.beginPath(); ctx.moveTo(...at(1.12, -4.5)); ctx.lineTo(...at(1.12, 4.5)); ctx.lineTo(...at(0.42, 0)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(C.jacket, -0.35); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(...at(1.05, -6)); ctx.lineTo(...at(0.42, 0)); ctx.lineTo(...at(1.05, 6)); ctx.stroke();
        ctx.fillStyle = shade(C.jacket, -0.4);
        for (const k of [0.32, 0.18]) { const b = at(k, 0.6); ctx.beginPath(); ctx.arc(b[0], b[1], 0.9, 0, Math.PI * 2); ctx.fill(); }
      }
      if (def.tie === 'long') { seg([at(0.98, 0), at(0.45, 0)], C.tie, 2.4, false); }
      else if (def.tie === 'bow') {
        const b = at(1.0, 0); ctx.fillStyle = C.tie;
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 4, b[1] - 2.2); ctx.lineTo(b[0] - 4, b[1] + 2.2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + 4, b[1] - 2.2); ctx.lineTo(b[0] + 4, b[1] + 2.2); ctx.closePath(); ctx.fill();
      }
    } else if (style === 'stripes') {
      for (let off = -12; off <= 12; off += 4.5) seg([at(-0.2, off), at(1.3, off)], stripe, 2, false);
    } else if (style === 'chandal') {
      seg([at(1.1, 1), at(0.0, 1)], shade(C.jacket, -0.4), 0.9, false);
      seg([at(1.1, -w1 + 1.5), at(-0.1, -w2 + 1.5)], stripe, 1.4, false);
      seg([at(1.1, w1 - 1.5), at(-0.1, w2 - 1.5)], stripe, 1.4, false);
      seg([at(1.02, -4), at(1.02, 4)], stripe, 2, false);
    } else if (style === 'hoodie') {
      ctx.fillStyle = shade(C.jacket, -0.18);
      const a = at(0.32, -6), b = at(0.32, 6), c2 = at(0.08, 7), d2 = at(0.08, -7);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c2); ctx.lineTo(...d2); ctx.closePath(); ctx.fill();
      seg([at(0.98, -2.5), at(0.74, -2.5)], stripe, 0.8, false); seg([at(0.98, 2.5), at(0.76, 2.5)], stripe, 0.8, false);
    } else if (style === 'tshirt') {
      const n = at(1.02, 0); ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(n[0], n[1], 3.6, 0, Math.PI); ctx.fill();
    }
    seg([at(.92, -w1 + 2), at(.74, -w1 + 2), at(.42, -w2 + 3)], shade(C.jacket, .31), 1.1, false);
    seg([at(.65, w1 - 2.4), at(.2, w2 - 2.6)], shade(C.jacket, -0.28), 1.65, false);
    // sombra lateral de papel
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.moveTo(...at(1.1, -w1)); ctx.lineTo(...at(1.1, -w1 + 3)); ctx.lineTo(...at(-0.1, -w2 + 3)); ctx.lineTo(...at(-0.1, -w2)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // pelo de súper / cuernos (detrás de la cara)
  const hk = fs / 30;
  if (powered && !lying) {
    ctx.fillStyle = flash ? '#fff' : '#ffe14a';
    ctx.strokeStyle = '#c99a00'; ctx.lineWidth = 1;
    ctx.beginPath();
    const spikes = 7;
    for (let i = 0; i <= spikes; i++) {
      const a = Math.PI * (1.05 + 0.9 * i / spikes);
      const rr = (i % 2 ? 14 : 22 + Math.sin(clock * 0.4 + i) * 1.5) * hk;
      ctx.lineTo(fcx + Math.cos(a) * rr - 2, fcy - 2 + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (def.alter && def.alter.horns && powered) {
    ctx.fillStyle = '#c80000';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fcx + s * 6 * hk, fcy - 11 * hk); ctx.lineTo(fcx + s * 12 * hk, fcy - 23 * hk); ctx.lineTo(fcx + s * 10 * hk, fcy - 9 * hk); ctx.fill(); }
  }

  // brazo delantero: detrás de la cabeza en guardia, delante al pegar o bloquear
  const armOver = ['attack', 'super', 'win', 'blockstun'].includes(f.state) || (f.state === 'crouch' && f.holdBack);
  if (!armOver) arm(sh, P('fe'), P('fh'), false);

  // cabeza grande de foto, sin cuello (estilo recortable)
  const ex = faceExpression(f, clock, opts.portrait);
  const rig = rigFor(ex.img);
  ctx.save();
  ctx.translate(fcx + ex.dx, fcy + ex.dy);
  if (lying) { ctx.translate(0, 8); ctx.rotate(-Math.PI / 2); ctx.translate(0, -8); }
  ctx.rotate(ex.rot);
  ctx.scale(ex.sx, ex.sy);
  if (opts.ghost) { ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(0, 0, fs * 0.45, fs * 0.48, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (drawPhotoHead(ctx, ex.img, fs, ex, def.colors.skin)) {
    if (flash) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, fs * 0.45, fs * 0.48, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = opts.alpha || 1; }
    if (powered && !flash) { ctx.globalAlpha = 0.14; ctx.fillStyle = def.aura; ctx.beginPath(); ctx.ellipse(0, 0, fs * 0.45, fs * 0.48, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = opts.alpha || 1; }
  } else disc([0, 0], fs * 0.42, C.skin);
  if (!opts.ghost) {
    const eyes = rig.eyes.map(ev => [(ev[0] - 0.5) * fs, (ev[1] - 0.5) * fs]);
    const mid = (eyes[0][0] + eyes[1][0]) / 2;
    if (def.alter && def.alter.shades && powered) {
      ctx.fillStyle = '#050505';
      for (const [x, y] of eyes) { ctx.beginPath(); ctx.ellipse(x, y, fs * 0.11, fs * 0.075, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillRect(eyes[0][0], eyes[0][1] - 1, eyes[1][0] - eyes[0][0], 1.6);
      ctx.fillStyle = '#ffffff99'; ctx.fillRect(eyes[0][0] - fs * 0.06, eyes[0][1] - fs * 0.03, 3, 1.2);
    }
    // cejas de cómic
    if (ex.brows && !flash) {
      ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = fs * 0.06; ctx.lineCap = 'round';
      ctx.beginPath();
      for (const [x, y] of eyes) {
        const out = x < mid ? -1 : 1;
        const ox = x + out * fs * 0.09, ix = x - out * fs * 0.05;
        if (ex.brows === 'angry') { ctx.moveTo(ox, y - fs * 0.14); ctx.lineTo(ix, y - fs * 0.07); }
        else { ctx.moveTo(ox, y - fs * 0.09); ctx.lineTo(ix, y - fs * 0.15); }
      }
      ctx.stroke();
    }
    if (ex.xeyes) {
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6;
      const r = fs * 0.07;
      for (const [x, y] of eyes) { ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
    }
    if (opts.eyesGlow || f.eyesGlow) {
      ctx.fillStyle = '#bff4ff'; ctx.shadowColor = '#3da5ff'; ctx.shadowBlur = 8;
      for (const [x, y] of eyes) ctx.fillRect(x - 2, y - 1.5, 4, 3);
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
  if (ex.dizzy && typeof drawDizzy === 'function') drawDizzy(ctx, fcx, fcy - fs * 0.55, clock);

  if (armOver) arm(sh, P('fe'), P('fh'), false);
  // estela del golpe (arco de movimiento)
  if (!opts.portrait && !opts.alpha && f.state === 'attack' && ATTACKS[f.attack] && !ATTACKS[f.attack].projectile) {
    const a = ATTACKS[f.attack];
    const k = f.t - a.startup;
    if (k >= -1 && k < a.active + 3) {
      const kick = f.attack.includes('kick');
      const j = kick ? 'ff' : 'fh';
      const air = f.attack[0] === 'j', crouch = f.attack[0] === 'c';
      const rest = POSE[air ? 'jump' : crouch ? 'crouch' : 'idle'][j], ext = POSE[f.attack][j];
      const r = [rest[0] * sx, rest[1] * sy], e2 = [ext[0] * sx, ext[1] * sy];
      const ctrl = kick ? [(r[0] + e2[0]) / 2 - 4, Math.min(r[1], e2[1]) + (crouch ? 8 : -10)] : [(r[0] + e2[0]) / 2, (r[1] + e2[1]) / 2 - 2];
      const fade = 1 - Math.max(0, k) / (a.active + 3);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.55 * fade; ctx.strokeStyle = powered ? def.aura : '#ffffff'; ctx.lineWidth = kick ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.quadraticCurveTo(ctrl[0], ctrl[1], e2[0], e2[1]); ctx.stroke();
      ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = kick ? 2.5 : 1.8;
      ctx.beginPath(); ctx.moveTo((r[0] + e2[0]) / 2, (r[1] + e2[1]) / 2); ctx.quadraticCurveTo(ctrl[0], ctrl[1], e2[0], e2[1]); ctx.stroke();
      if (!kick) for (const dy of [-3, 0, 3]) { ctx.globalAlpha = 0.5 * fade; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e2[0] - 14, e2[1] + dy); ctx.lineTo(e2[0] - 5, e2[1] + dy); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (opts.extra) opts.extra(ctx, P, p);
  ctx.restore();
}


// El otro gemelo Murgia aparece detrás al transformarse (con la misma ropa)
function twinOf(f) {
  if (!f.powered || !f.def.alter || !f.def.alter.twin) return null;
  const base = CHARACTERS.find(c => c.id === f.def.alter.twin);
  return base ? applyOutfit(base, f.def.outfitIdx || 0) : null;
}

function drawTwin(ctx, f, clock, opts = {}) {
  const tdef = twinOf(f);
  if (!tdef) return;
  const tw = Object.assign({}, f, { def: tdef, x: f.x - f.facing * 24, flash: 0, invuln: 0 });
  drawFighter(ctx, tw, clock, Object.assign({ pose: getPose(f, clock + 7) }, opts));
}


// Retrato para menús (canvas propio)
function drawPortrait(canvas, def, opts = {}) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fake = { def, x: 0, y: 0, facing: opts.flip ? -1 : 1, state: 'idle', t: 0, side: 0, flash: 0, invuln: 0, vx: 0, powered: !!opts.powered, talk: opts.talk ? 1 : 0 };
  const scale = opts.full ? canvas.height / 112 : canvas.height / 84;
  ctx.save();
  ctx.translate(canvas.width / 2 - (opts.flip ? -2 : 2) * scale, canvas.height + (opts.full ? -3 : 14 * scale));
  ctx.scale(scale, scale);
  drawFighter(ctx, fake, opts.clock || 0, { portrait: !opts.powered, pose: opts.full ? POSE.win : POSE.idle });
  ctx.restore();
}

// ---------- Proyectiles y partículas ----------
function drawProjectile(ctx, pr, clock) {
  const r = 7 + Math.sin(clock * 0.6) * 1;
  ctx.save();
  ctx.globalAlpha = 0.35; ctx.fillStyle = pr.color;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(pr.x - Math.sign(pr.vx) * i * 6, pr.y, r - i * 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pr.core; ctx.beginPath(); ctx.arc(pr.x + Math.sign(pr.vx) * 1.5, pr.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    if (p.star) {
      const s = p.size * (1.4 - p.life / p.max);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, rr = i % 2 ? s * 0.35 : s;
        ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
      }
      ctx.fill();
    } else if (p.soft) {
      ctx.globalAlpha *= 0.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - p.life / p.max), 0, Math.PI * 2); ctx.fill();
    } else ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------
function outlinedText(ctx, txt, x, y, size, fill, stroke = '#000', align = 'center', lw = 3) {
  ctx.font = `bold ${size}px Impact, 'Arial Black', sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}

// ---------- Chispas de golpe ----------
function ghostColors(col) {
  return { skin: col, jacket: col, shirt: col, tie: col, pants: col, shoes: col, stripe: col };
}

function drawSpark(ctx, sp) {
  const k = sp.t / 16;
  ctx.save();
  ctx.translate(sp.x, sp.y);
  const big = sp.type === 'heavy' || sp.type === 'super' || sp.type === 'parry';
  const R = (big ? 26 : 16) * (0.4 + k);
  if (sp.type === 'parry') {
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#7fdcff'; ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c8f0ff';
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(R * 0.9, -1, R * 0.7, 2); }
  } else if (sp.type === 'block') {
    ctx.globalAlpha = 1 - k;
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.strokeRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2);
    ctx.fillStyle = 'rgba(159,232,255,0.35)'; ctx.fillRect(-R * 0.35, -R * 0.35, R * 0.7, R * 0.7);
  } else {
    const col = sp.type === 'light' ? '#fff6b0' : sp.type === 'super' ? '#ff6af0' : '#ffb020';
    // anillo
    ctx.globalAlpha = Math.max(0, 1 - k * 1.2);
    ctx.strokeStyle = col; ctx.lineWidth = (big ? 4 : 2.5) * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    // rayos
    ctx.rotate(sp.rot);
    ctx.fillStyle = col;
    const n = big ? 10 : 7;
    for (let i = 0; i < n; i++) {
      ctx.rotate(Math.PI * 2 / n);
      const len = R * (i % 2 ? 0.9 : 1.5), w = big ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(R * 0.25, -w); ctx.lineTo(R * 0.25 + len, 0); ctx.lineTo(R * 0.25, w); ctx.fill();
    }
    // núcleo
    if (sp.t < 5) { ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, (big ? 9 : 6) * (1 - sp.t / 5), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- HUD ----------
function slantPath(ctx, x, y, w, h, slantRight) {
  const s = h * 0.9;
  ctx.beginPath();
  if (slantRight) { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - s, y + h); ctx.lineTo(x, y + h); }
  else { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + s, y + h); }
  ctx.closePath();
}

function drawBar(ctx, f, x, y, w, rightSide, clock) {
  const h = 11;
  // marco metálico
  const mg = ctx.createLinearGradient(0, y - 3, 0, y + h + 3);
  mg.addColorStop(0, '#fff0bd'); mg.addColorStop(0.45, '#d79969'); mg.addColorStop(0.55, '#81464f'); mg.addColorStop(1, '#dea785');
  ctx.fillStyle = '#000'; slantPath(ctx, x - 4, y - 4, w + 8, h + 8, !rightSide); ctx.fill();
  ctx.fillStyle = mg; slantPath(ctx, x - 3, y - 3, w + 6, h + 6, !rightSide); ctx.fill();
  ctx.save();
  slantPath(ctx, x, y, w, h, !rightSide); ctx.clip();
  ctx.fillStyle = '#1a0204'; ctx.fillRect(x, y, w, h);
  const show = w * f.shownHp / f.maxHp, real = w * f.hp / f.maxHp;
  ctx.fillStyle = '#e8102a';
  if (rightSide) ctx.fillRect(x, y, show, h); else ctx.fillRect(x + w - show, y, show, h);
  const low = f.hp / f.maxHp < 0.3;
  const gr = ctx.createLinearGradient(0, y, 0, y + h);
  if (low && Math.floor(clock / 8) % 2) { gr.addColorStop(0, '#ffb0a0'); gr.addColorStop(1, '#ff3a1a'); }
  else if (rightSide) { gr.addColorStop(0, '#fff6a9'); gr.addColorStop(0.45, '#ffa952'); gr.addColorStop(1, '#ce3947'); }
  else { gr.addColorStop(0, '#e3ffc7'); gr.addColorStop(0.45, '#7ce499'); gr.addColorStop(1, '#22917e'); }
  ctx.fillStyle = gr;
  if (rightSide) ctx.fillRect(x, y, real, h); else ctx.fillRect(x + w - real, y, real, h);
  // brillo y marcas
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y + 1, w, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 1; i < 10; i++) ctx.fillRect(x + (w * i) / 10, y, 0.8, h);
  ctx.restore();
}

function displayName(f) {
  return f.powered && f.def.alter ? f.def.alter.name : f.def.name;
}

function drawNamePlate(ctx, f, x, y, rightSide, tag, tagCol) {
  const name = displayName(f);
  ctx.font = "bold 10px Impact, 'Arial Black', sans-serif";
  const w = ctx.measureText(name).width + 18;
  const bx = rightSide ? x - w : x;
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; slantPath(ctx, bx, y - 6, w, 13, !rightSide); ctx.fill();
  outlinedText(ctx, name, rightSide ? x - 6 : x + 6, y + 0.5, 10, f.powered ? '#ffd000' : '#ffffff', '#000', rightSide ? 'right' : 'left', 2.5);
  outlinedText(ctx, tag, rightSide ? bx - 4 : bx + w + 4, y + 0.5, 8, tagCol, '#000', rightSide ? 'right' : 'left', 2);
}

function drawMeter(ctx, f, x, y, rightSide, clock) {
  // medidor de racha: 4 casillas (4 golpes seguidos sin recibir daño)
  const cw = 15, ch = 6, gap = 2, n = GAME.METER_MAX;
  const total = n * (cw + gap);
  const x0 = rightSide ? x - total : x;
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x0 - 2, y - 2, total + 2, ch + 4);
  for (let i = 0; i < n; i++) {
    const idx = rightSide ? n - 1 - i : i;
    const cx = x0 + i * (cw + gap);
    const on = f.powered || f.meter > idx;
    let col = '#20242c';
    if (on) col = f.powered ? `hsl(${(clock * 6 + i * 40) % 360},100%,60%)` : '#2ea8ff';
    ctx.fillStyle = col; slantPath(ctx, cx, y, cw, ch, !rightSide); ctx.fill();
    if (on && !f.powered) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(cx + 1, y + 1, cw - 4, 1.5); }
  }
  if (f.powered) {
    const k = f.powerTimer / GAME.POWER_TIME;
    ctx.fillStyle = '#000'; ctx.fillRect(x0, y + ch + 3, total - 2, 3);
    ctx.fillStyle = f.def.aura; ctx.fillRect(rightSide ? x0 + (total - 2) * (1 - k) : x0, y + ch + 3, (total - 2) * k, 3);
    outlinedText(ctx, '¡SECRETO!  ★', rightSide ? x0 - 4 : x0 + total + 4, y + 3, 9, Math.floor(clock / 6) % 2 ? '#fff' : '#ffd000', '#a00000', rightSide ? 'right' : 'left', 2.5);
  } else {
    outlinedText(ctx, 'RACHA', rightSide ? x0 - 4 : x0 + total + 4, y + 3, 7, '#9fd8ff', '#000', rightSide ? 'right' : 'left', 2);
  }
}

function drawHUD(ctx, g) {
  const bw = 180, clock = g.clock;
  drawBar(ctx, g.p1, 16, 12, bw, false, clock);
  drawBar(ctx, g.p2, GAME.W - 16 - bw, 12, bw, true, clock);
  drawNamePlate(ctx, g.p1, 16, 33, false, 'TÚ', '#3df2ff');
  drawNamePlate(ctx, g.p2, GAME.W - 16, 33, true, 'CPU', '#ff8c3d');
  // victorias de ronda
  for (let i = 0; i < GAME.ROUNDS_TO_WIN; i++) {
    const mark = (cx, won) => {
      ctx.save(); ctx.translate(cx, 33); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#000'; ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.fillStyle = won ? '#ffd000' : '#2a2a30'; ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    };
    mark(16 + bw - 6 - i * 12, g.p1.wins > i);
    mark(GAME.W - 16 - bw + 6 + i * 12, g.p2.wins > i);
  }
  drawMeter(ctx, g.p1, 18, 45, false, clock);
  drawMeter(ctx, g.p2, GAME.W - 18, 45, true, clock);
  // reloj
  const secs = Math.max(0, Math.ceil(g.timer / 60));
  const mg = ctx.createLinearGradient(0, 4, 0, 36);
  mg.addColorStop(0, '#f4f4fa'); mg.addColorStop(0.5, '#6a6a7a'); mg.addColorStop(1, '#d0d0dc');
  ctx.fillStyle = '#000'; ctx.fillRect(GAME.W / 2 - 19, 3, 38, 32);
  ctx.fillStyle = mg; ctx.fillRect(GAME.W / 2 - 18, 4, 36, 30);
  ctx.fillStyle = '#0a0a14'; ctx.fillRect(GAME.W / 2 - 15, 7, 30, 24);
  outlinedText(ctx, String(secs).padStart(2, '0'), GAME.W / 2, 20, 22, secs <= 10 && Math.floor(clock / 15) % 2 ? '#ff4040' : '#fff', '#000', 'center', 2);
  // contador de combos
  for (const [f, x, al] of [[g.p2, 22, 'left'], [g.p1, GAME.W - 22, 'right']]) {
    if (f.combo >= 2 && f.comboShow > 0) {
      const pop = f.comboShow > 52 ? 1 + (f.comboShow - 52) * 0.08 : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.comboShow / 15);
      ctx.translate(x, 92); ctx.scale(pop, pop);
      outlinedText(ctx, String(f.combo), 0, 0, 30, '#ffe23a', '#a00000', al, 4);
      ctx.font = "bold 30px Impact, 'Arial Black', sans-serif";
      const w = ctx.measureText(String(f.combo)).width;
      outlinedText(ctx, 'GOLPES', al === 'left' ? w + 4 : -w - 4, 6, 11, '#ffffff', '#a00000', al, 3);
      ctx.restore();
    }
  }
}


function drawBanner(ctx, text, k, color1 = '#fff27a', color2 = '#ff7a00', size = 44) {
  // k: 0..1 progreso de aparición
  const s = k < 0.15 ? 2.2 - (k / 0.15) * 1.2 : 1;
  ctx.save();
  ctx.translate(GAME.W / 2, GAME.VH / 2 - 20);
  ctx.scale(s, s);
  ctx.font = `bold ${size}px Impact, 'Arial Black', sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const gr = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  gr.addColorStop(0, color1); gr.addColorStop(1, color2);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.strokeText(text, 0, 0);
  ctx.strokeStyle = '#7a0000'; ctx.lineWidth = 4; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = gr; ctx.fillText(text, 0, 0);
  ctx.restore();
}
