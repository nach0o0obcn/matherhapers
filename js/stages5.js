// ============================================================
//  Mundos nuevos: animaciones, ambiente de luz y gente
// ============================================================
'use strict';

// coche que pasa por la calzada (se dibuja cada fotograma)
S2.traffic = function (ctx, t, o) {
  const span = 480 + 160;
  for (let i = 0; i < o.cars.length; i++) {
    const [col, taxi] = o.cars[i], dir = (i + (o.dir || 0)) % 2 ? -1 : 1, sp = o.speed * (1 + i * 0.25);
    const k = ((t * sp + i * span * 0.52 + (o.seed || 0) * 90) % span);
    const x = dir > 0 ? k - 80 : 560 - k;
    S2.car(ctx, x, 226.6, col, { s: 0.8, flip: dir < 0, taxi: !!taxi });
  }
};

const STAGE_ANIM = {
  maristas(ctx, t) { S2.traffic(ctx, t, { cars: [['#e8e8e8'], ['#3a6ea5']], speed: 0.9, seed: 1 }); },
  sanjuan(ctx, t) { S2.traffic(ctx, t, { cars: [['#e8c53a', true], ['#9a2a2a'], ['#e8c53a', true]], speed: 1.1, seed: 2 }); },
  snack(ctx, t) {
    S2.traffic(ctx, t, { cars: [['#c9c9d0']], speed: 0.8, seed: 3 });
    const f = (t % 200 > 190 || (t % 97 > 92)) ? 0.55 : 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    S2.glow(ctx, 280, 156, 120, '#ff3b30', 0.12 * f + Math.sin(t * 0.08) * 0.02);
    ctx.restore();
    if (f < 1) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(238, 142, 84, 22); }
  },
  discoteca(ctx, t, hype) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const beat = (t % 30) / 30, pulse = 1 - beat;
    for (const [bx, ph, col] of [[150, 0, '#35e0ff'], [330, 2.1, '#ff2fb4'], [240, 4.2, '#9bff4a'], [90, 1.1, '#ffd24a'], [390, 3.3, '#a26bff']]) {
      const a = -Math.PI / 2 + Math.sin(t * 0.03 + ph) * 0.9;
      const L = 220, w = 0.07 + hype * 0.002;
      const gr = ctx.createLinearGradient(bx, 66, bx + Math.cos(a) * L, 66 + Math.sin(a) * L);
      gr.addColorStop(0, rgba(col, 0.38)); gr.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx, 66);
      ctx.lineTo(bx + Math.cos(a - w) * L, 66 + Math.sin(a - w) * L); ctx.lineTo(bx + Math.cos(a + w) * L, 66 + Math.sin(a + w) * L); ctx.fill();
      S2.glow(ctx, bx, 66, 8, col, 0.7);
    }
    ctx.restore();
    // ecualizador en la pantalla LED
    for (let i = 0; i < 30; i++) {
      const h = 6 + (Math.sin(t * 0.18 + i * 0.7) * 0.5 + 0.5) * 22 * (0.5 + pulse * 0.5);
      ctx.fillStyle = `hsl(${(i * 12 + t * 2) % 360},95%,58%)`; ctx.fillRect(154 + i * 5.8, 150 - h, 4.2, h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 112; y < 152; y += 2) ctx.fillRect(150, y, 180, 0.6);
    if (t % 240 > 232 || hype > 0 && t % 6 < 2) { ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, 0, 480, 270); }
    // niebla del suelo
    for (let i = 0; i < 6; i++) { const fx = (i * 110 + t * 0.35) % 560 - 40; const gr = ctx.createRadialGradient(fx, 232, 0, fx, 232, 70); gr.addColorStop(0, 'rgba(200,170,255,0.1)'); gr.addColorStop(1, 'rgba(200,170,255,0)'); ctx.fillStyle = gr; ctx.fillRect(fx - 70, 190, 140, 60); }
  },
  ciutadella(ctx, t) {
    ctx.save();
    ctx.beginPath(); ctx.rect(194, 130, 94, 58); ctx.rect(110, 190, 260, 16); ctx.clip();
    for (let i = 0; i < 14; i++) {
      const k = ((t * 1.3 + i * 11) % 56) / 56, x = 214 + (i % 7) * 7 + 1.5;
      ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - k)})`; ctx.fillRect(x, 132 + k * 56, 1.4, 6);
    }
    for (let i = 0; i < 16; i++) {
      const k = ((t * 0.5 + i * 17) % 40) / 40, x = 120 + (i * 53 % 240);
      ctx.strokeStyle = `rgba(255,255,255,${0.4 * (1 - k)})`; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(x, 192 + (i * 7) % 12, 2 + k * 8, 0.6 + k * 1.6, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  },
  barceloneta(ctx, t) {
    // olas que rompen en la orilla y brillos del sol
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.35 + i * 38) % 152) / 152, y = 174 + k * 36, a = Math.sin(k * Math.PI);
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`; ctx.lineWidth = 0.6 + k * 1.6;
      ctx.beginPath(); for (let x = 0; x <= 480; x += 8) { const yy = y + Math.sin(x * 0.04 + t * 0.03 + i) * 1.5; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke();
    }
    for (let i = 0; i < 22; i++) { const x = (i * 71 + t * 0.2) % 480, y = 152 + (i * 13) % 24; ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * Math.sin(t * 0.15 + i * 2.3)})`; ctx.fillRect(x, y, 1.6, 0.6); }
  },
  montjuic(ctx, t) {
    // teleférico: dos cabinas en el cable
    const k = (t * 0.0009) % 1;
    for (const [kk, dir] of [[k, 1], [(k + 0.5) % 1, -1]]) {
      const p = dir > 0 ? kk : 1 - kk, x = 60 + p * 380, y = 36 + p * 62 + Math.sin(t * 0.05 + kk * 9) * 0.5;
      ctx.strokeStyle = '#222'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 6); ctx.stroke();
      ctx.fillStyle = '#d8312b'; ctx.fillRect(x - 5, y + 6, 10, 8); ctx.fillStyle = '#bfe3f5'; ctx.fillRect(x - 4, y + 7, 8, 4); ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x - 5, y + 13, 10, 1.2);
    }
  },
  gotic(ctx, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const lx of [118, 362]) { const fl = 0.5 + Math.sin(t * 0.31 + lx) * 0.08 + Math.sin(t * 0.77 + lx * 2) * 0.05; S2.glow(ctx, lx, 150, 70, '#ffb04a', 0.34 * fl); S2.glow(ctx, lx, 150, 16, '#fff0c0', 0.6 * fl); }
    ctx.restore();
    for (let i = 0; i < 16; i++) { const x = 190 + (i * 37 + t * 0.12) % 100, y = 40 + (i * 53 + t * 0.2) % 170; ctx.fillStyle = `rgba(255,240,200,${0.25 + 0.2 * Math.sin(t * 0.07 + i)})`; ctx.fillRect(x, y, 0.9, 0.9); }
  },
  gracia(ctx, t) { S2.traffic(ctx, t, { cars: [['#e8c53a', true], ['#1c1c22'], ['#e8c53a', true]], speed: 1.0, seed: 5 }); },
  ramblas(ctx, t) { },
};

// luz y color de cada mundo (lo lee fx.js)
Object.assign(STAGE_LOOK, {
  maristas:    { tint: '#ffd98a', tintA: 0.14, vig: 0.42, bloom: 0.22, haze: '#f4f0e0', hazeA: 0.08, rays: '#fff3c0', raysA: 0.09, refl: 0, dust: 1, rim: '#fff0c0' },
  sanjuan:     { tint: '#ffa860', tintA: 0.2, vig: 0.5, bloom: 0.26, haze: '#ffd2a0', hazeA: 0.1, rays: '#ffe0b0', raysA: 0.1, refl: 0.03, dust: 1, rim: '#ffd29a' },
  snack:       { tint: '#ff7a4a', tintA: 0.2, vig: 0.62, bloom: 0.42, haze: '#ff9a7a', hazeA: 0.08, rays: '', raysA: 0, refl: 0.18, dust: 0, rim: '#ff6a4a', rim2: '#ffd27a' },
  discoteca:   { tint: '#c13bff', tintA: 0.24, vig: 0.66, bloom: 0.5, haze: '#7a30ff', hazeA: 0.12, rays: '', raysA: 0, refl: 0.24, dust: 0, rim: '#ff2fb4', rim2: '#35e0ff' },
  ciutadella:  { tint: '#b6ff7a', tintA: 0.1, vig: 0.42, bloom: 0.22, haze: '#f0ffe0', hazeA: 0.08, rays: '#fffbd0', raysA: 0.14, refl: 0, dust: 1, rim: '#fff6c0' },
  barceloneta: { tint: '#ffe08a', tintA: 0.12, vig: 0.38, bloom: 0.3, haze: '#e8fbff', hazeA: 0.1, rays: '#fff6d0', raysA: 0.08, refl: 0, dust: 1, rim: '#fff4c0' },
  montjuic:    { tint: '#ff9a50', tintA: 0.22, vig: 0.52, bloom: 0.32, haze: '#ffcf9a', hazeA: 0.12, rays: '#ffd9a0', raysA: 0.12, refl: 0, dust: 1, rim: '#ffc888' },
  ramblas:     { tint: '#ffd08a', tintA: 0.14, vig: 0.44, bloom: 0.22, haze: '#fff0d0', hazeA: 0.08, rays: '#fff0c8', raysA: 0.1, refl: 0, dust: 1, rim: '#ffe6b0' },
  gotic:       { tint: '#ffa05a', tintA: 0.22, vig: 0.62, bloom: 0.34, haze: '#ffcf9a', hazeA: 0.1, rays: '#ffd9a0', raysA: 0.12, refl: 0, dust: 1, rim: '#ffbe7a' },
  gracia:      { tint: '#ffbe80', tintA: 0.16, vig: 0.48, bloom: 0.24, haze: '#fff0d8', hazeA: 0.08, rays: '#ffe8c0', raysA: 0.09, refl: 0.02, dust: 1, rim: '#ffe0b0' },
});

// gente de fondo y pájaros
Object.assign(STAGE_LIFE, {
  maristas:    { crowd: [[24, '#3b7dd8', '#2c3e50'], [38, '#f1c40f', '#34495e'], [446, '#e74c3c', '#222'], [460, '#2ecc71', '#2c3e50']], walkers: 2, walkY: 211, birds: 3 },
  sanjuan:     { crowd: [[22, '#c0392b', '#2c3e50'], [450, '#8e44ad', '#2c3e50'], [466, '#16a085', '#222']], walkers: 2, walkY: 211, birds: 4 },
  snack:       { crowd: [[26, '#e67e22', '#222'], [42, '#ecf0f1', '#555'], [446, '#7f8c8d', '#222']], walkers: 1, walkY: 211, birds: 0 },
  discoteca:   { crowd: [[26, '#ff2fb4', '#111'], [42, '#35e0ff', '#222'], [444, '#a26bff', '#111'], [460, '#ffffff', '#333']], walkers: 0, birds: 0 },
  ciutadella:  { crowd: [[24, '#27ae60', '#333'], [456, '#2980b9', '#222']], walkers: 2, walkY: 214, birds: 5 },
  barceloneta: { crowd: [[24, '#e74c3c', '#3a8ae0'], [40, '#f1c40f', '#1abc9c'], [446, '#ffffff', '#e67e22'], [462, '#3498db', '#f1c40f']], walkers: 2, walkY: 214, birds: 6 },
  montjuic:    { crowd: [[24, '#c0392b', '#2c3e50'], [452, '#f39c12', '#34495e']], walkers: 1, walkY: 212, birds: 3 },
  ramblas:     { crowd: [[22, '#e74c3c', '#2c3e50'], [38, '#3498db', '#eee'], [446, '#f1c40f', '#333'], [462, '#1abc9c', '#2c3e50']], walkers: 3, walkY: 212, birds: 4 },
  gotic:       { crowd: [[24, '#8e5a3a', '#222'], [454, '#c0392b', '#2c3e50']], walkers: 1, walkY: 214, birds: 2 },
  gracia:      { crowd: [[22, '#2c3e50', '#111'], [38, '#ecf0f1', '#2c3e50'], [448, '#d35400', '#222'], [464, '#8e44ad', '#2c3e50']], walkers: 2, walkY: 211, birds: 2 },
});
