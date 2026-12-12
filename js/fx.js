// ============================================================
//  Acabado visual: luz, brillo, color de cine, sombras y reflejos
//  Se adapta solo: si el móvil va justo, apaga lo más pesado.
// ============================================================
'use strict';

// Ambiente de cada escenario: color de la luz, neblina, rayos de sol, reflejo del suelo...
const STAGE_LOOK = {
  calle:     { tint: '#ff9a5a', tintA: 0.20, vig: 0.52, bloom: 0.22, haze: '#ffd2a0', hazeA: 0.10, rays: '#ffdfae', raysA: 0.10, refl: 0.06, dust: 1, rim: '#ffd9a8' },
  terraza:   { tint: '#ffc070', tintA: 0.18, vig: 0.46, bloom: 0.22, haze: '#ffe8c0', hazeA: 0.08, rays: '#fff0c8', raysA: 0.09, refl: 0.05, dust: 1, rim: '#ffe6b0' },
  parque:    { tint: '#b6ff7a', tintA: 0.12, vig: 0.44, bloom: 0.22, haze: '#e4ffd0', hazeA: 0.08, rays: '#fffbd0', raysA: 0.13, refl: 0,    dust: 1, rim: '#fff6c0' },
  piramides: { tint: '#ffb870', tintA: 0.16, vig: 0.48, bloom: 0.22, haze: '#ffe0b8', hazeA: 0.10, rays: '#ffeccc', raysA: 0.11, refl: 0.05, dust: 1, rim: '#ffe2b0' },
  papa:      { tint: '#ff2f86', tintA: 0.26, vig: 0.62, bloom: 0.46, haze: '#7a30ff', hazeA: 0.12, rays: '',        raysA: 0,    refl: 0.22, dust: 0, rim: '#ff6fb0', rim2: '#3df2ff' },
  topxic:    { tint: '#4aff6a', tintA: 0.22, vig: 0.62, bloom: 0.46, haze: '#2aff80', hazeA: 0.10, rays: '',        raysA: 0,    refl: 0.22, dust: 0, rim: '#8dff7a', rim2: '#ff3df2' },
  bolsa:     { tint: '#4a8cff', tintA: 0.20, vig: 0.56, bloom: 0.36, haze: '#9cc2ff', hazeA: 0.12, rays: '#cfe2ff', raysA: 0.07, refl: 0.20, dust: 1, rim: '#bcd8ff' },
  sagrada:   { tint: '#ffb27a', tintA: 0.17, vig: 0.48, bloom: 0.24, haze: '#ffd8b0', hazeA: 0.10, rays: '#ffe6c4', raysA: 0.12, refl: 0.05, dust: 1, rim: '#ffd6a8' },
  cine:      { tint: '#ff4a4a', tintA: 0.20, vig: 0.60, bloom: 0.40, haze: '#ff9a7a', hazeA: 0.10, rays: '',        raysA: 0,    refl: 0.16, dust: 0, rim: '#ffb0a0', rim2: '#ffd75a' },
  espanyol:  { tint: '#7ab0ff', tintA: 0.18, vig: 0.50, bloom: 0.32, haze: '#cfe0ff', hazeA: 0.12, rays: '#ffffff', raysA: 0.09, refl: 0.04, dust: 1, rim: '#d8e8ff' },
};

// luz actual (la leen los dibujos de los luchadores)
const LIGHT = { rim: '#ffe2b0', rim2: '', on: true };

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a) { const c = hexRgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

const FX = {
  q: 2,                       // 2 = todo · 1 = sin reflejos · 0 = solo lo básico
  _acc: 0, _n: 0,
  _s1: null, _s2: null, _s3: null,

  look(id) { return STAGE_LOOK[id] || STAGE_LOOK.calle; },

  setLight(id) {
    const L = this.look(id);
    LIGHT.rim = L.rim; LIGHT.rim2 = L.rim2 || ''; LIGHT.on = true;
  },

  // mide los fotogramas y baja la calidad si el móvil se queda corto
  perf(dt) {
    if (dt > 100 || dt <= 0) return;
    this._acc += dt; this._n++;
    if (this._n >= 150) {
      const avg = this._acc / this._n;
      if (avg > 25 && this.q > 0) this.q--;
      this._acc = 0; this._n = 0;
    }
  },

  // ---------- Sombras suaves ----------
  shadow(ctx, f) {
    if (f.hidden) return;
    const G = GAME.GROUND;
    const lift = Math.max(0, G - f.y);
    const k = Math.max(0.35, 1 - lift / 110);
    const lying = f.state === 'ko' || f.state === 'down';
    const r = (16 * f.def.build.w + (lying ? 16 : 0)) * (0.7 + k * 0.3);
    ctx.save();
    ctx.translate(f.x + (lying ? -4 * f.facing : 0), G + 1);
    ctx.scale(1, 0.2);
    // sombra ancha y difusa
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
    g.addColorStop(0, `rgba(0,0,0,${0.34 * k})`); g.addColorStop(0.6, `rgba(0,0,0,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
    // sombra de contacto, más oscura y pequeña
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.7);
    g.addColorStop(0, `rgba(0,0,0,${0.5 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // ---------- Reflejo en el suelo mojado ----------
  reflect(ctx, f, clock, id) {
    const k = this.look(id).refl;
    if (!k || this.q < 2 || f.hidden) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, GAME.GROUND + 1, GAME.W, GAME.H);
    ctx.clip();
    ctx.translate(0, 2 * (GAME.GROUND + 1)); ctx.scale(1, -1);
    drawFighter(ctx, f, clock, { alpha: k, reflect: true });
    ctx.restore();
  },

  // ---------- Luz y atmósfera del escenario (encima del fondo, debajo de los luchadores) ----------
  stageLight(ctx, id, clock) {
    const L = this.look(id), W = GAME.W, G = GAME.GROUND, H = GAME.H;
    // neblina en el horizonte (da profundidad)
    let g = ctx.createLinearGradient(0, G - 100, 0, G + 2);
    g.addColorStop(0, rgba(L.haze, 0)); g.addColorStop(1, rgba(L.haze, L.hazeA));
    ctx.fillStyle = g; ctx.fillRect(0, G - 100, W, 102);
    // el suelo se oscurece hacia el borde de la pantalla
    g = ctx.createLinearGradient(0, G, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = g; ctx.fillRect(0, G, W, H - G);
    // brillo de luces de neón en el suelo mojado
    if (L.refl >= 0.15) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const p = 0.05 + Math.sin(clock * 0.05) * 0.015;
      g = ctx.createLinearGradient(0, G, W, G);
      g.addColorStop(0, rgba(L.rim, 0)); g.addColorStop(0.3, rgba(L.rim, p)); g.addColorStop(0.7, rgba(L.rim2 || L.rim, p)); g.addColorStop(1, rgba(L.rim2 || L.rim, 0));
      ctx.fillStyle = g; ctx.fillRect(0, G, W, H - G);
      ctx.restore();
    }
    if (this.q < 1) return;
    // rayos de luz
    if (L.rays) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x0 = 40 + i * 125 + Math.sin(clock * 0.006 + i * 1.7) * 14, w0 = 18 + (i % 2) * 10;
        const g2 = ctx.createLinearGradient(x0, -10, x0 - 70, G);
        g2.addColorStop(0, rgba(L.rays, L.raysA)); g2.addColorStop(1, rgba(L.rays, 0));
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.moveTo(x0, -10); ctx.lineTo(x0 + w0, -10); ctx.lineTo(x0 - 40 + w0 * 2.4, G); ctx.lineTo(x0 - 70, G); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // motas de polvo flotando en la luz
    if (L.dust) {
      ctx.save(); ctx.fillStyle = rgba(L.rays || '#ffffff', 0.55);
      for (let i = 0; i < 16; i++) {
        const x = (i * 97 + clock * (0.10 + (i % 4) * 0.05)) % (W + 20) - 10;
        const y = 50 + (i * 41) % 170 + Math.sin(clock * 0.025 + i * 2) * 7;
        ctx.globalAlpha = 0.25 + 0.25 * Math.sin(clock * 0.06 + i);
        ctx.beginPath(); ctx.arc(x, y, 0.7 + (i % 3) * 0.35, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  },

  // ---------- Postproceso de cine (encima de todo el mundo, debajo del HUD) ----------
  post(ctx, id, clock, hype) {
    const L = this.look(id), W = GAME.W, Hh = GAME.VH, res = GAME.RES;
    ctx.save();
    ctx.setTransform(res, 0, 0, res, 0, 0);
    // 1) brillo (bloom): copia pequeña, se queda solo con lo muy claro y se suma encima
    if (this.q >= 1 && L.bloom && typeof document !== 'undefined') {
      try {
        if (!this._s1) {
          const mk = w => { const c = document.createElement('canvas'); c.width = w; c.height = 64; return c; };
          this._s1 = mk(112); this._s2 = mk(112); this._s3 = mk(28);
        }
        const sw = 112, sh = Math.max(24, Math.round(sw * Hh / W)), s1 = this._s1, s2 = this._s2, s3 = this._s3;
        if (s1.height !== sh) { s1.height = sh; s2.height = sh; s3.height = Math.max(8, Math.round(sh / 4)); }
        const a = s1.getContext('2d'), b = s2.getContext('2d'), c = s3.getContext('2d');
        a.imageSmoothingEnabled = true;
        a.globalCompositeOperation = 'copy'; a.drawImage(ctx.canvas, 0, 0, sw, sh);
        // curva: oscurece los medios tonos y deja los brillos (se multiplica la imagen por sí misma)
        b.globalCompositeOperation = 'copy'; b.drawImage(s1, 0, 0);
        b.globalCompositeOperation = 'multiply'; b.drawImage(s1, 0, 0); b.drawImage(s1, 0, 0);
        c.globalCompositeOperation = 'copy'; c.imageSmoothingEnabled = true; c.drawImage(s2, 0, 0, s3.width, s3.height);
        const k = L.bloom * (1 + Math.min(1, hype / 60) * 0.6);
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.min(1, k * 1.6); ctx.drawImage(s3, 0, 0, W, Hh);
        ctx.globalAlpha = Math.min(1, k * 0.9); ctx.drawImage(s2, 0, 0, W, Hh);
      } catch (e) { this.q = Math.min(this.q, 0); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // 2) color de cine (tinte de ambiente con mezcla suave)
    ctx.globalCompositeOperation = 'soft-light';
    if (ctx.globalCompositeOperation === 'soft-light') {
      ctx.fillStyle = rgba(L.tint, Math.min(1, L.tintA * 1.7)); ctx.fillRect(0, 0, W, Hh);
      ctx.globalCompositeOperation = 'source-over';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = rgba(L.tint, L.tintA * 0.25); ctx.fillRect(0, 0, W, Hh);
    }
    // 3) viñeta: bordes oscuros que centran la mirada
    const vg = ctx.createRadialGradient(W / 2, Hh * 0.55, Hh * 0.45, W / 2, Hh * 0.55, W * 0.66);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${L.vig})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, Hh);
    ctx.restore();
  },
};
