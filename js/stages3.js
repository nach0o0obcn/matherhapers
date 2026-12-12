// ============================================================
//  Mundos nuevos (1/2): Maristas · Paseo de Sant Joan · El Snack · Discoteca · Ciutadella
// ============================================================
'use strict';

// oscurece una zona (noche) con tinte azul
function nightTint(g, y0, y1, a = 0.5, col = '10,14,44') {
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, y0, 480, y1 - y0); g.restore();
}
// luz de neón que se refleja en la calle mojada
function wetGlow(g, x, w, col, a = 0.3, y0 = 219, y1 = 270) {
  // mancha de luz elíptica y suave (sin bordes) sobre el suelo mojado
  const R = y1 - y0;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.translate(x + w / 2, y0); g.scale(w / 2 / R, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
  gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(-R, 0, R * 2, R);
  g.restore();
}

// ---------- Arc de Triomf (ladrillo rojo, estilo neomudéjar) ----------
function drawArc(g, cx, by, s) {
  g.save(); g.translate(cx, by); g.scale(s, s);
  const br = '#a5452b', hl = '#cf7a52', dk = '#6e2a1a';
  S2.vg(g, -50, -64, 100, 64, [[0, shade(br, 0.1)], [1, dk]]);
  for (let y = -64; y < 0; y += 2.6) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(-50, y, 100, 0.3); }
  g.fillStyle = hl; g.fillRect(-50, -66, 100, 3);                                           // remate
  for (let x = -50; x < 50; x += 6) { g.fillStyle = br; g.fillRect(x, -70, 3.5, 4.5); g.fillStyle = hl; g.fillRect(x, -70, 3.5, 0.8); }
  S2.vg(g, -50, -56, 100, 7, [[0, '#d9b48c'], [1, '#b98a62']]);                           // friso claro
  for (let x = -48; x < 48; x += 5) { g.fillStyle = 'rgba(80,30,10,0.5)'; g.beginPath(); g.arc(x + 2.5, -49, 2, Math.PI, 0); g.fill(); }
  g.fillStyle = '#1b1210';                                                                   // arco principal
  g.beginPath(); g.moveTo(-13, 0); g.lineTo(-13, -30); g.arc(0, -30, 13, Math.PI, 0); g.lineTo(13, 0); g.fill();
  S2.vg(g, -11, -41, 22, 41, [[0, '#ffd9a0'], [1, '#c47a40']]);                            // luz del fondo
  g.fillStyle = '#1b1210'; g.fillRect(-11, -41, 22, 41); S2.vg(g, -9, -36, 18, 36, [[0, '#f6c88a'], [1, '#a8643a']]);
  g.strokeStyle = '#e2c49c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-13, 0); g.lineTo(-13, -30); g.arc(0, -30, 13, Math.PI, 0); g.lineTo(13, 0); g.stroke();
  for (const sx of [-1, 1]) {                                                                 // laterales con arcos ciegos
    for (let i = 0; i < 2; i++) { const ax = sx * (28 + i * 11); g.fillStyle = '#3a1a10'; g.beginPath(); g.moveTo(ax - 4, -8); g.lineTo(ax - 4, -20); g.arc(ax, -20, 4, Math.PI, 0); g.lineTo(ax + 4, -8); g.fill(); }
    g.fillStyle = '#d9b48c'; g.fillRect(sx > 0 ? 24 : -49, -34, 25, 8);
    g.fillStyle = 'rgba(90,40,20,0.35)'; for (let i = 0; i < 4; i++) g.fillRect((sx > 0 ? 25 : -48) + i * 6, -33, 3, 6);
  }
  g.restore();
}

// ============================================================
//  1 · COLEGIO MARISTAS
// ============================================================
STAGE_DRAW.maristas = function (g) {
  const r = seeded(201);
  S2.sky(g, [[0, '#5fa8e6'], [0.6, '#b9dcf3'], [1, '#f7edd2']], 200, { x: 70, y: 50, r: 110, col: '#fff1b8' }, 6, r);
  S2.skyline(g, 192, '#9fb0bf', r, 30, 80);
  S2.haze(g, 120, 80, '#e8f0f4', 0.55);
  for (const tx of [22, 112, 372, 462]) S2.tree(g, tx, 202, 0.9, r, { leaf: '#4c8c34', ht: 34, cr: 26, n: 30 });
  const brick = '#b4603c', stone = '#e8dcc0';
  const wing = { base: brick, brick: true, r, fh: 26, cw: 20, ww: 12, wh: 16, groundH: 18, trim: stone, frame: '#efe6cf', sill: stone, lit: 0.12, balcony: false };
  S2.facade(g, { ...wing, x: -6, y: 66, w: 158, h: 138 });
  S2.facade(g, { ...wing, x: 328, y: 66, w: 158, h: 138 });
  S2.facade(g, { ...wing, x: 146, y: 40, w: 188, h: 164, cw: 22, ww: 13 });
  // portada con columnas, frontón y escalinata
  S2.vg(g, 184, 132, 112, 72, [[0, '#f0e6cc'], [1, '#c4b894']]);
  S2.poly(g, [[178, 134], [302, 134], [240, 108]], '#efe4c6'); S2.poly(g, [[186, 133], [294, 133], [240, 112]], '#d2c6a2');
  g.fillStyle = '#b8ab88'; g.beginPath(); g.arc(240, 123, 5.5, 0, 7); g.fill(); g.fillStyle = '#6f93b0'; g.beginPath(); g.arc(240, 123, 4, 0, 7); g.fill();
  S2.vg(g, 180, 134, 120, 17, [[0, '#f4ead0'], [1, '#c8bc98']]);
  D.text(g, 'COLEGIO MARISTAS', 240, 142.5, 8.5, '#6a4a1a', { weight: 'bold', font: "Georgia, 'Times New Roman', serif" });
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(180, 151, 120, 1.8);
  for (const cx of [190, 215, 265, 290]) {
    S2.hg(g, cx - 3.5, 152, 7, 46, [[0, '#fbf3df'], [0.6, '#dcd0ae'], [1, '#a89c7c']]);
    g.fillStyle = '#efe4c4'; g.fillRect(cx - 5, 151, 10, 3); g.fillRect(cx - 5, 196, 10, 3);
  }
  S2.vg(g, 222, 164, 36, 40, [[0, '#2e2a26'], [1, '#14110f']]);                                // puerta
  S2.vg(g, 224, 166, 15.5, 38, [[0, '#8fb4c8'], [1, '#3b5a6c']]); S2.vg(g, 240.5, 166, 15.5, 38, [[0, '#8fb4c8'], [1, '#3b5a6c']]);
  g.fillStyle = '#2e2a26'; g.fillRect(239.2, 166, 1.2, 38); g.fillRect(224, 178, 32, 1);
  g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(224, 190); g.lineTo(236, 166); g.lineTo(239, 166); g.lineTo(224, 196); g.fill();
  for (let i = 0; i < 5; i++) { S2.vg(g, 196 - i * 1.5, 198 + i * 1.2, 88 + i * 3, 1.2, [[0, '#f2ead4'], [1, '#bcb08c']]); }
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(184, 196, 112, 1);
  // torre del reloj
  S2.vg(g, 222, 8, 36, 34, [[0, '#d8c8a4'], [1, '#a89874']]); S2.cornice(g, 222, 14, 36, '#efe4c4');
  S2.poly(g, [[218, 9], [262, 9], [240, -8]], '#7a4a3a');
  g.fillStyle = '#f6f1e2'; g.beginPath(); g.arc(240, 26, 8, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 0.9; g.stroke();
  g.beginPath(); g.moveTo(240, 26); g.lineTo(240, 20.5); g.moveTo(240, 26); g.lineTo(244, 28); g.stroke();
  // mástil con banderas (senyera + escuela)
  S2.vg(g, 130, 24, 1.8, 180, [[0, '#d8d8d8'], [1, '#8a8a8a']]); g.fillStyle = '#f2c84b'; g.beginPath(); g.arc(131, 23, 2, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#c8202a' : '#f6c832'; g.beginPath(); g.moveTo(132, 27 + i * 1.8); g.quadraticCurveTo(144, 25 + i * 1.8 + 1.5, 158, 28 + i * 1.8); g.lineTo(158, 29.8 + i * 1.8); g.quadraticCurveTo(144, 26.8 + i * 1.8 + 1.5, 132, 28.8 + i * 1.8); g.fill(); }
  // canasta del patio (detrás de la valla)
  S2.vg(g, 58, 150, 2, 52, [[0, '#6a6e74'], [1, '#33363a']]); g.fillStyle = '#f4f4f4'; g.fillRect(48, 144, 20, 13); g.strokeStyle = '#c0392b'; g.lineWidth = 0.9; g.strokeRect(53, 148, 10, 7);
  g.strokeStyle = '#e8641c'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(58, 159, 5, 1.4, 0, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.4; for (let i = -4; i <= 4; i += 2) { g.beginPath(); g.moveTo(58 + i, 159.5); g.lineTo(58 + i * 0.55, 167); g.stroke(); }
  // valla de hierro con muro de piedra y pilares
  S2.vg(g, 0, 196, 480, 7, [[0, '#b7ad94'], [1, '#85795f']]);
  for (let x = 0; x < 480; x += 3.2) { g.fillStyle = '#1b1d20'; g.fillRect(x, 178, 0.9, 19); g.beginPath(); g.moveTo(x - 0.5, 178); g.lineTo(x + 0.45, 174.5); g.lineTo(x + 1.4, 178); g.fill(); }
  g.fillStyle = '#1b1d20'; g.fillRect(0, 181, 480, 0.9); g.fillRect(0, 192, 480, 0.9);
  for (const px of [0, 70, 160, 320, 410, 476]) { S2.hg(g, px - 3, 168, 7, 35, [[0, '#d8ceb4'], [1, '#948a70']]); g.fillStyle = '#e8dfc6'; g.fillRect(px - 4, 166, 9, 3); g.fillStyle = '#b3a98e'; g.fillRect(px - 2.5, 164, 6, 2.4); }
  S2.bush(g, 40, 200, 1, r, '#2f7a35'); S2.bush(g, 350, 200, 1.2, r, '#3a8a3a'); S2.bush(g, 450, 200, 1, r, '#2f7a35');
  // calle
  S2.ground(g, { seed: 3, far1: '#cfc9bb', far2: '#aea89b', road: { manhole: 150, dashOff: 6 }, shadow: [[12, 54], [338, 80]] });
  S2.car(g, 84, 225.6, '#b8403a', { s: 0.78 });
  S2.person(g, 300, 213, '#2c7fb8', '#3a3a44', 0.62, '#d9a98a', '#3a2a1a', { bag: '#d35400' });
  S2.person(g, 313, 213.5, '#e8c13a', '#2c3e50', 0.58, '#c99470', '#111');
  // señal de niños y bolardos
  S2.vg(g, 438, 192, 1.6, 48, [[0, '#9a9ca0'], [1, '#5a5c60']]);
  S2.poly(g, [[438.8, 170], [451, 192], [426.6, 192]], '#cc2a24'); S2.poly(g, [[438.8, 175], [447.5, 190], [430, 190]], '#fafafa');
  g.fillStyle = '#111'; g.beginPath(); g.arc(436, 183, 1.1, 0, 7); g.arc(441.6, 184, 1.1, 0, 7); g.fill(); g.fillRect(435.2, 184, 1.7, 4.5); g.fillRect(440.8, 185, 1.7, 3.6);
  g.fillStyle = 'rgba(10,15,35,0.2)'; g.beginPath(); g.moveTo(438, 240); g.lineTo(480, 262); g.lineTo(474, 266); g.lineTo(436, 242); g.fill();
  for (const bx of [30, 120, 360]) S2.bollard(g, bx, 239);
  S2.haze(g, 190, 40, '#fff3d0', 0.12);
};

// ============================================================
//  2 · PASEO DE SANT JOAN (avenida con el Arc de Triomf al fondo)
// ============================================================
STAGE_DRAW.sanjuan = function (g) {
  const r = seeded(202);
  S2.sky(g, [[0, '#35609f'], [0.45, '#c98f86'], [0.8, '#ffc78f'], [1, '#ffe0b0']], 205, { x: 240, y: 158, r: 150, col: '#ffbf72' }, 5, r, '#ffd9bd');
  S2.skyline(g, 198, '#9a7f86', r, 14, 46);
  drawArc(g, 240, 202, 0.95);
  S2.haze(g, 120, 90, '#ffd2a0', 0.4);
  // fachadas en perspectiva (se hacen pequeñas hacia el centro)
  const f = (x, s, w, h, base, seed, a) => {
    g.save(); g.translate(x, 204); g.scale(s, s);
    S2.facade(g, { x: 0, y: -h, w, h, base, r: seeded(seed), fh: 26, cw: 22, ww: 11, wh: 16, groundH: 30, balcony: true, shut: '#3d6b4a', sill: '#efe3c8', trim: shade(base, 0.3), lit: 0.1, sky1: '#ffd9a8', sky2: '#b48a8a' });
    g.restore();
    if (a) { g.fillStyle = `rgba(255,205,160,${a})`; g.fillRect(x, 0, w * s, 204); }
  };
  f(196, 0.4, 40, 150, '#d6bf99', 11, 0.4); f(268, 0.4, 40, 150, '#c9b08c', 13, 0.4);
  f(128, 0.62, 100, 200, '#e0cfae', 14, 0.2); f(290, 0.62, 100, 200, '#d9b898', 15, 0.2);
  f(-12, 1, 176, 196, '#d9c3a0', 16, 0); f(328, 1, 170, 200, '#c9a888', 17, 0);
  // filas de plátanos en fuga
  for (const [tx, s] of [[200, 0.42], [280, 0.42], [172, 0.58], [308, 0.58], [140, 0.78], [340, 0.78]]) S2.tree(g, tx, 204, s, r, { leaf: '#6b8f3a', ht: 52, cr: 30, n: 28 });
  S2.haze(g, 150, 60, '#ffd3a0', 0.15);
  S2.ground(g, { seed: 4, far1: '#c2b8a6', far2: '#a59b89', road: { c1: '#54504f', c2: '#3a3836', manhole: 330 }, shadow: [[20, 56], [350, 70]] });
  // coches en la calzada
  S2.car(g, 372, 225.6, '#e8c53a', { s: 0.78, taxi: true, flip: true }); S2.car(g, 70, 225.6, '#2f5d8a', { s: 0.78 });
  // farolas modernistas, bancos y papeleras
  S2.lamp(g, 62, 238, 74, { col: '#23302b', double: true }); S2.lamp(g, 422, 238, 74, { col: '#23302b', double: true });
  S2.bench(g, 118, 238, 30); S2.bench(g, 352, 238, 30);
  for (const px of [44, 150, 400]) S2.bollard(g, px, 240);
  S2.person(g, 200, 212, '#8e44ad', '#2c3e50', 0.6, '#e8c09a', '#6a3a1a', { bag: '#222' });
  S2.person(g, 282, 212.5, '#c0392b', '#34495e', 0.56, '#a07050', '#111');
  S2.haze(g, 195, 45, '#ffcf99', 0.14);
};

// ============================================================
//  3 · EL SNACK (bocatería de barrio, de noche)
// ============================================================
STAGE_DRAW.snack = function (g) {
  const r = seeded(203);
  S2.sky(g, [[0, '#0b1230'], [0.6, '#262152'], [1, '#6a3f6e']], 200, null, 0, r);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 480, r() * 110, 0.8, 0.8); }
  S2.glow(g, 410, 44, 30, '#cfe0ff', 0.45); g.fillStyle = '#eef4ff'; g.beginPath(); g.arc(410, 44, 7, 0, 7); g.fill();
  S2.skyline(g, 196, '#1a1a38', r, 30, 90, '#ffd27a');
  // bloque de viviendas a la izquierda
  S2.facade(g, { x: -10, y: 30, w: 176, h: 174, base: '#7a6a62', r, night: true, lit: 0.4, fh: 26, cw: 22, ww: 11, wh: 16, groundH: 30, balcony: true, shut: '#3a4a4a', frame: '#2a2420', sill: '#a89c88', trim: '#9a8c80' });
  // la bocatería (edificio bajo de dos plantas)
  S2.facade(g, { x: 158, y: 100, w: 244, h: 104, base: '#a8523a', brick: true, r, night: true, lit: 0.5, fh: 26, cw: 30, ww: 13, wh: 15, groundH: 54, frame: '#2a2420', sill: '#6a4a3a', trim: '#7a3a2a', iron: '#111' });
  nightTint(g, 0, 204, 0.38);
  // rótulo luminoso
  g.fillStyle = '#17110e'; g.fillRect(196, 138, 168, 38); g.fillStyle = '#2b1d16'; g.fillRect(198, 140, 164, 34);
  S2.glow(g, 280, 156, 110, '#ff3b30', 0.28);
  D.neon(g, 'EL SNACK', 280, 154, 26, '#ff2a2a', { blur: 14 });
  D.text(g, '★ BOCATAS · HAMBURGUESAS ★', 280, 169, 6.5, '#ffd64a', { weight: 'bold', font: 'Arial, sans-serif' });
  // escaparate + toldo
  S2.shop(g, 166, 184, 228, 20, { r, night: true, awning: ['#d62a2a', '#f4efe2'], frame: '#241a14' });
  // pizarra de menú y neveras
  g.fillStyle = '#16181a'; g.fillRect(172, 190, 40, 30); g.strokeStyle = '#6a5a3a'; g.lineWidth = 1; g.strokeRect(172, 190, 40, 30);
  D.text(g, 'MENÚ', 192, 195, 5, '#fff', { font: 'Arial, sans-serif' });
  g.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 4; i++) g.fillRect(176, 200 + i * 4.5, 20 + (i % 2) * 8, 0.9);
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#e03a3a', '#f0c030', '#3a8ae0', '#40c070'][i]; g.fillRect(262 + i * 22, 196, 8, 12); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(262 + i * 22, 196, 2, 12); }
  // callejón a la derecha con grafitis, contenedor y escalera de incendios
  S2.facade(g, { x: 400, y: 60, w: 90, h: 144, base: '#5a4f56', brick: true, r, night: true, lit: 0.3, fh: 26, cw: 22, ww: 10, wh: 15, groundH: 20, frame: '#222', trim: '#6a5e66' });
  nightTint(g, 60, 204, 0.4);
  D.text(g, 'MTHRS', 444, 196, 11, '#ff3d7f', { stroke: '#1a0a1a', lw: 2.4 }); D.text(g, 'XOSKI', 430, 181, 8, '#3df2ff', { stroke: '#0a1a2a', lw: 2 });
  g.strokeStyle = '#151515'; g.lineWidth = 0.8; for (let f = 0; f < 3; f++) { const fy = 92 + f * 26; g.beginPath(); g.moveTo(404, fy); g.lineTo(440, fy); g.stroke(); for (let x = 404; x < 440; x += 3) { g.beginPath(); g.moveTo(x, fy); g.lineTo(x, fy + 5); g.stroke(); } }
  // máquina expendedora a la izquierda
  S2.vg(g, 120, 172, 24, 32, [[0, '#2a5fb0'], [1, '#17346a']]); g.fillStyle = '#e8f4ff'; g.fillRect(123, 176, 14, 18);
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#e33', '#fc3', '#3c6', '#39f', '#f63', '#c3f'][i]; g.fillRect(124 + (i % 3) * 4.4, 178 + Math.floor(i / 3) * 7, 3, 5); }
  S2.glow(g, 132, 186, 26, '#9ad0ff', 0.35); g.fillStyle = '#111'; g.fillRect(139, 180, 4, 14);
  // calle
  S2.ground(g, { seed: 6, far1: '#6b6866', far2: '#4a4846', road: { c1: '#2c2c33', c2: '#1d1d22', manhole: 80 }, pav: { c1: '#77736d', c2: '#55524d' } });
  nightTint(g, 203, 270, 0.42);
  wetGlow(g, 150, 260, '#ff3b30', 0.34, 217, 270); wetGlow(g, 100, 360, '#ffb040', 0.14, 217, 270);
  // mesas y sillas en la acera lejana
  for (const tx of [210, 340]) {
    g.fillStyle = '#1a1a1a'; g.fillRect(tx - 0.5, 207, 1, 6); g.fillStyle = '#d8d8d8'; g.beginPath(); g.ellipse(tx, 207, 6, 1.6, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { g.fillStyle = '#e8d8b0'; g.fillRect(tx + sx * 9 - 2, 207, 4, 1.3); g.fillStyle = '#222'; g.fillRect(tx + sx * 9 - 2, 208, 0.6, 5); g.fillRect(tx + sx * 9 + 1.4, 208, 0.6, 5); }
  }
  // moto de reparto
  g.save(); g.translate(430, 226); g.scale(0.85, 0.85);
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 0.5, 15, 1.7, 0, 0, 7); g.fill();
  for (const wx of [-10, 10]) { g.fillStyle = '#111'; g.beginPath(); g.arc(wx, -5, 5, 0, 7); g.fill(); g.fillStyle = '#777'; g.beginPath(); g.arc(wx, -5, 2.2, 0, 7); g.fill(); }
  S2.poly(g, [[-9, -6], [-4, -13], [6, -13], [11, -8], [3, -5]], '#d33a2a'); g.fillStyle = '#e8e8e8'; g.fillRect(-12, -22, 11, 9); g.fillStyle = '#c8301f'; g.fillRect(-12, -22, 11, 1.5);
  g.fillStyle = '#222'; g.fillRect(8, -16, 1.4, 8); g.fillRect(6.5, -17, 4, 1.4);
  g.restore();
  S2.lamp(g, 148, 238, 70, { col: '#1f2824', on: true }); S2.lamp(g, 420, 238, 70, { col: '#1f2824', on: true });
  S2.person(g, 100, 212, '#555', '#222', 0.6, '#c99470', '#111');
};

// ============================================================
//  4 · DISCOTECA
// ============================================================
STAGE_DRAW.discoteca = function (g) {
  const r = seeded(204);
  S2.sky(g, [[0, '#07061a'], [0.6, '#1d0b3c'], [1, '#4a1360']], 200, null, 0, r);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`; g.fillRect(r() * 480, r() * 90, 0.8, 0.8); }
  S2.skyline(g, 198, '#120b2a', r, 36, 100, '#9a7aff');
  // edificios laterales
  S2.facade(g, { x: -10, y: 50, w: 100, h: 154, base: '#2a2440', r, night: true, lit: 0.25, fh: 26, cw: 22, ww: 10, wh: 15, groundH: 20, frame: '#0e0b18', trim: '#3a3256', sill: '#4a4268' });
  S2.facade(g, { x: 390, y: 40, w: 100, h: 164, base: '#2a2440', r, night: true, lit: 0.25, fh: 26, cw: 22, ww: 10, wh: 15, groundH: 20, frame: '#0e0b18', trim: '#3a3256', sill: '#4a4268' });
  // el local: caja negra con franjas de neón y pantalla LED
  S2.vg(g, 84, 62, 312, 142, [[0, '#1a1426'], [1, '#07050d']]);
  for (let x = 90; x < 390; x += 8) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(x, 62, 0.8, 142); }
  S2.cornice(g, 84, 62, 312, '#2a2240');
  for (const [x, c] of [[100, '#ff2fb4'], [118, '#35e0ff'], [362, '#35e0ff'], [380, '#ff2fb4']]) { g.fillStyle = c; g.fillRect(x, 70, 2.2, 130); S2.glow(g, x + 1, 135, 36, c, 0.35); }
  S2.glow(g, 240, 100, 150, '#ff2fb4', 0.3);
  D.neon(g, 'DISCOTECA', 240, 92, 34, '#ff2fb4', { blur: 18, lw: 3 });
  g.fillStyle = '#0c0816'; g.fillRect(150, 112, 180, 40); g.strokeStyle = '#2a2240'; g.lineWidth = 2; g.strokeRect(150, 112, 180, 40);
  for (let y = 114; y < 150; y += 3) for (let x = 152; x < 328; x += 3) { g.fillStyle = `hsl(${(x * 1.4 + y * 2) % 360},95%,${40 + ((x * y) % 17)}%)`; g.globalAlpha = 0.55; g.fillRect(x, y, 2.2, 2.2); }
  g.globalAlpha = 1;
  D.text(g, 'SÁBADO · DJ INVITADO · 00:00', 240, 160, 7, '#35e0ff', { weight: 'bold', font: 'Arial, sans-serif', glow: '#35e0ff', blur: 6 });
  // altavoces apilados
  for (const sx of [96, 380]) for (let i = 0; i < 3; i++) { S2.vg(g, sx, 168 + i * 12, 16, 12, [[0, '#2a2a30'], [1, '#0e0e12']]); g.fillStyle = '#050508'; g.beginPath(); g.arc(sx + 8, 174 + i * 12, 4, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 0.4; g.stroke(); }
  // puerta, alfombra roja y cuerdas
  S2.vg(g, 212, 164, 56, 40, [[0, '#1e1830'], [1, '#08060f']]); S2.glow(g, 240, 190, 40, '#ff4a6a', 0.45);
  g.fillStyle = '#1b1426'; g.fillRect(238.8, 164, 2.4, 40);
  S2.vg(g, 214, 166, 24, 38, [[0, '#ff8aa0'], [1, '#c02a52']]); S2.vg(g, 242, 166, 24, 38, [[0, '#ff8aa0'], [1, '#c02a52']]); nightTint(g, 166, 204, 0.3, '40,0,30');
  g.fillStyle = '#d8b04a'; g.fillRect(210, 162, 60, 2.2);
  for (const px of [58, 424]) { D.palm(g, px, 204, 58); S2.glow(g, px + 4, 190, 38, '#c13bff', 0.28); }
  nightTint(g, 0, 62, 0.15);
  S2.ground(g, { seed: 8, far1: '#4a4658', far2: '#322e40', road: { c1: '#24222c', c2: '#17151d', manhole: 400, dash: true }, pav: { c1: '#5a566a', c2: '#3a3648', slab: 28 } });
  nightTint(g, 203, 270, 0.4, '14,8,40');
  wetGlow(g, 100, 280, '#ff2fb4', 0.4, 217, 270); wetGlow(g, 260, 200, '#35e0ff', 0.34, 217, 270);
  // alfombra roja en perspectiva
  S2.poly(g, [[213, 204], [267, 204], [330, 270], [150, 270]], '#8a1230');
  const cg = g.createLinearGradient(0, 204, 0, 270); cg.addColorStop(0, 'rgba(255,90,110,0.25)'); cg.addColorStop(1, 'rgba(0,0,0,0.25)');
  S2.poly(g, [[213, 204], [267, 204], [330, 270], [150, 270]], cg);
  g.strokeStyle = '#d8b04a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(213, 204); g.lineTo(150, 270); g.moveTo(267, 204); g.lineTo(330, 270); g.stroke();
  for (let i = 0; i < 12; i++) { const t = i / 12; g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(213 - 63 * t, 204 + 66 * t, 54 + 126 * t, 0.6); }
  // postes dorados con cuerda de terciopelo
  const post = (x, y, s) => { g.fillStyle = '#e6c25a'; g.fillRect(x - 0.7 * s, y - 14 * s, 1.4 * s, 14 * s); g.beginPath(); g.arc(x, y - 14 * s, 1.7 * s, 0, 7); g.fill(); g.fillStyle = '#b8942e'; g.beginPath(); g.ellipse(x, y, 3 * s, 1 * s, 0, 0, 7); g.fill(); };
  const sides = [[-1, 208], [-1, 224], [1, 208], [1, 224]];
  for (const [sx, y] of sides) { const t = (y - 204) / 66, x = 240 + sx * (27 + 63 * t); post(x, y + 6, 0.8 + t * 0.4); }
  for (const sx of [-1, 1]) { g.strokeStyle = '#a3123a'; g.lineWidth = 1.5; const x1 = 240 + sx * (27 + 63 * 0.06), x2 = 240 + sx * (27 + 63 * 0.3); g.beginPath(); g.moveTo(x1, 207); g.quadraticCurveTo((x1 + x2) / 2, 222, x2, 213 + 12); g.stroke(); }
  // seguratas de espaldas
  S2.person(g, 197, 216, '#0d0d10', '#0d0d10', 0.95, '#a07050', '#111'); S2.person(g, 283, 216, '#0d0d10', '#0d0d10', 0.95, '#c99470', '#111');
  // limusina negra
  S2.car(g, 405, 225.6, '#16161c', { s: 0.82, flip: true });
  S2.car(g, 60, 225.6, '#7a1a4a', { s: 0.78 });
};

// ============================================================
//  5 · PARQUE DE LA CIUTADELLA (cascada monumental)
// ============================================================
STAGE_DRAW.ciutadella = function (g) {
  const r = seeded(205);
  S2.sky(g, [[0, '#4d9be0'], [0.55, '#a9d6f2'], [1, '#f4efd6']], 190, { x: 380, y: 40, r: 120, col: '#fff3c0' }, 6, r);
  S2.haze(g, 110, 90, '#dff0f2', 0.45);
  for (let i = 0; i < 15; i++) S2.tree(g, -10 + i * 36 + r() * 14, 198 - r() * 6, 1 + r() * 0.35, r, { leaf: i % 2 ? '#3f7f2c' : '#4b8f33', ht: 28 + r() * 10, cr: 32, n: 26 });
  // cascada monumental
  const stone = '#d6c8a4';
  S2.vg(g, 126, 150, 228, 56, [[0, '#e0d3b0'], [1, '#b6a784']]);
  for (let t = 0; t < 4; t++) {                                                               // escalones laterales
    const y = 156 + t * 12, w = 114 - t * 14;
    for (const sx of [-1, 1]) { S2.vg(g, sx > 0 ? 240 : 240 - w, y, w, 12, [[0, shade(stone, 0.12)], [1, shade(stone, -0.18)]]); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(sx > 0 ? 240 : 240 - w, y, w, 0.8); }
  }
  S2.vg(g, 184, 96, 112, 62, [[0, '#e8dcb8'], [1, '#bcaa84']]); S2.cornice(g, 184, 96, 112, '#f0e6c8');   // cuerpo central
  g.fillStyle = '#6a5a40'; g.beginPath(); g.moveTo(206, 158); g.lineTo(206, 124); g.arc(240, 124, 34, Math.PI, 0); g.lineTo(274, 158); g.fill();   // hornacina
  S2.vg(g, 210, 126, 60, 32, [[0, '#8a7656'], [1, '#4a3c28']]);
  for (const cx of [194, 214, 266, 286]) { S2.hg(g, cx - 3, 100, 6, 58, [[0, '#f6edd2'], [1, '#a89a76']]); g.fillStyle = '#efe4c4'; g.fillRect(cx - 4.5, 98, 9, 3); }
  S2.poly(g, [[180, 98], [300, 98], [240, 76]], '#e2d5b0'); S2.poly(g, [[190, 97], [290, 97], [240, 80]], '#c6b78e');
  // cuadriga dorada
  g.fillStyle = '#d8a82a'; g.fillRect(228, 66, 24, 10); g.beginPath(); g.arc(240, 62, 5, 0, 7); g.fill();
  for (let i = -1; i <= 1; i += 2) { g.beginPath(); g.ellipse(240 + i * 10, 70, 6, 3.2, 0, 0, 7); g.fill(); g.fillRect(240 + i * 14 - 1, 66, 2, 8); }
  S2.glow(g, 240, 68, 26, '#ffe08a', 0.45);
  // estanque
  S2.vg(g, 110, 190, 260, 16, [[0, '#6fb6c8'], [1, '#2f7e98']]);
  g.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 30; i++) g.fillRect(114 + r() * 252, 191 + r() * 13, 2 + r() * 5, 0.5);
  S2.vg(g, 106, 187, 268, 4, [[0, '#e8dcb8'], [1, '#a89874']]); S2.vg(g, 106, 205, 268, 3, [[0, '#a89874'], [1, '#74684c']]);
  // chorros de agua
  for (let i = 0; i < 9; i++) { const wx = 212 + i * 7; S2.vg(g, wx, 132, 3, 56, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(220,245,255,0.85)']]); }
  // macizos de flores
  for (const fx of [40, 100, 380, 440]) {
    S2.bush(g, fx, 205, 1.2, r, '#2f7a35');
    for (let i = 0; i < 22; i++) { g.fillStyle = ['#e84a6a', '#f2c230', '#fff', '#c15fe0'][i % 4]; g.beginPath(); g.arc(fx + (r() - 0.5) * 30, 198 + r() * 8, 0.9, 0, 7); g.fill(); }
  }
  // camino de gravilla
  S2.vg(g, 0, 207, 480, 63, [[0, '#d4c19a'], [1, '#a88f66']]);
  S2.grain(g, 0, 207, 480, 63, 1800, r, ['rgba(255,255,255,0.28)', 'rgba(90,70,40,0.3)', 'rgba(150,120,80,0.35)'], 1.1);
  for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(90,70,40,0.12)'; g.lineWidth = 0.8; const ry = 214 + i * 8; g.beginPath(); g.moveTo(0, ry); g.quadraticCurveTo(240, ry + (i % 2 ? 3 : -3), 480, ry); g.stroke(); }
  S2.vg(g, 0, 207, 480, 3, [[0, '#8a7a5c'], [1, '#c8b58e']]); g.fillStyle = '#5d4b30'; g.fillRect(0, 207, 480, 0.7);
  // sombras moteadas de los árboles
  for (let i = 0; i < 36; i++) { g.fillStyle = `rgba(30,60,20,${0.1 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 480, 214 + r() * 54, 5 + r() * 12, 1.6 + r() * 3, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(255,250,200,0.16)'; g.beginPath(); g.ellipse(r() * 480, 214 + r() * 54, 3 + r() * 6, 1 + r() * 1.6, 0, 0, 7); g.fill(); }
  // árboles grandes en primer plano lateral, bancos, farolas
  S2.tree(g, 16, 238, 1.5, r, { leaf: '#3f7f2c', ht: 70, cr: 36, n: 46, trunk: '#6e5a42' });
  S2.tree(g, 464, 238, 1.5, r, { leaf: '#4b8f33', ht: 70, cr: 36, n: 46, trunk: '#6e5a42' });
  S2.castShadow(g, 5, 18, 238, 266, 50, 0.2); S2.castShadow(g, 453, 18, 238, 266, 50, 0.2);
  S2.bench(g, 112, 238, 32); S2.bench(g, 340, 238, 32); S2.lamp(g, 80, 238, 70, { col: '#2c3a34' }); S2.lamp(g, 400, 238, 70, { col: '#2c3a34' });
  S2.person(g, 160, 214, '#2ecc71', '#2c3e50', 0.62, '#e8c09a', '#6a3a1a'); S2.person(g, 312, 214, '#e67e22', '#34495e', 0.6, '#a07050', '#111', { bag: '#6a3a1a' });
  S2.haze(g, 190, 50, '#fff6d8', 0.1);
};
