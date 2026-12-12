// ============================================================
//  Mundos nuevos (2/2): Barceloneta · Montjuïc · Ramblas · Barri Gòtic · Passeig de Gràcia
// ============================================================
'use strict';

function pine(g, x, y, s, r, col = '#2f5f33') {
  S2.vg(g, x - 1.6 * s, y - 26 * s, 3.2 * s, 26 * s, [[0, '#5a4430'], [1, '#33261a']]);
  for (let i = 0; i < 6; i++) {
    const ty = y - 18 * s - i * 11 * s, w = (24 - i * 3.4) * s;
    S2.poly(g, [[x - w, ty + 12 * s], [x, ty - 6 * s], [x + w, ty + 12 * s]], shade(col, -0.2 + i * 0.03));
    S2.poly(g, [[x - w, ty + 12 * s], [x, ty - 6 * s], [x - w * 0.1, ty + 12 * s]], shade(col, 0.12 + i * 0.02));
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(255,240,170,0.18)'; g.fillRect(x - w * 0.8 + r() * w * 0.9, ty + r() * 9 * s, 1.2, 1.2); }
  }
}

// ============================================================
//  6 · PLAYA DE LA BARCELONETA
// ============================================================
STAGE_DRAW.barceloneta = function (g) {
  const r = seeded(206);
  S2.sky(g, [[0, '#2f8fe8'], [0.55, '#8fd0f4'], [1, '#e6f6fb']], 156, { x: 390, y: 36, r: 130, col: '#fff6c8' }, 7, r);
  // mar: bandas de color + horizonte
  S2.vg(g, 0, 150, 480, 60, [[0, '#2778a8'], [0.35, '#2ea0c0'], [0.75, '#52cdd0'], [1, '#8fe6dc']]);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.1})`; g.fillRect(r() * 480, 151 + r() * 56, 6 + r() * 22, 0.5); }
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(0, 149.6, 480, 0.8);
  S2.glow(g, 390, 158, 60, '#fff2b0', 0.4);                                       // reflejo del sol
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,250,210,0.75)'; g.fillRect(372 + r() * 36, 152 + r() * 40, 2 + r() * 7, 0.7); }
  // hotel con forma de vela, a la izquierda de la costa
  S2.poly(g, [[34, 150], [34, 56], [44, 38], [62, 30], [66, 40], [64, 150]], '#9ec4dc');
  const hv = g.createLinearGradient(34, 0, 66, 0); hv.addColorStop(0, 'rgba(255,255,255,0.5)'); hv.addColorStop(0.45, 'rgba(255,255,255,0)'); hv.addColorStop(1, 'rgba(10,50,90,0.45)');
  S2.poly(g, [[34, 150], [34, 56], [44, 38], [62, 30], [66, 40], [64, 150]], hv);
  g.fillStyle = 'rgba(20,60,100,0.3)'; for (let y = 44; y < 148; y += 3.6) g.fillRect(36, y, 29, 0.5);
  S2.poly(g, [[0, 150], [0, 140], [24, 138], [64, 142], [140, 146], [140, 150]], '#79a6a0');   // paseo marítimo lejano
  for (const [bx, bw, bh] of [[78, 12, 18], [96, 9, 12], [108, 14, 20], [124, 10, 14]]) { S2.vg(g, bx, 146 - bh, bw, bh, [[0, '#d8cbb0'], [1, '#a89a80']]); }
  // veleros
  for (const [bx, by, s] of [[150, 162, 1], [250, 156, 0.7], [320, 170, 1.15]]) {
    g.fillStyle = '#f6f6f6'; g.beginPath(); g.moveTo(bx, by - 18 * s); g.lineTo(bx + 11 * s, by - 2 * s); g.lineTo(bx, by - 2 * s); g.fill();
    g.fillStyle = '#e8e0d0'; g.beginPath(); g.moveTo(bx - 1.5 * s, by - 15 * s); g.lineTo(bx - 8 * s, by - 2 * s); g.lineTo(bx - 1.5 * s, by - 2 * s); g.fill();
    g.fillStyle = '#2a3a52'; g.beginPath(); g.moveTo(bx - 10 * s, by - 2 * s); g.lineTo(bx + 13 * s, by - 2 * s); g.lineTo(bx + 9 * s, by + 1.6 * s); g.lineTo(bx - 7 * s, by + 1.6 * s); g.fill();
  }
  // orilla: arena mojada y espuma
  S2.vg(g, 0, 206, 480, 12, [[0, '#9fe0d8'], [0.35, '#d9efe6'], [0.45, '#bca678'], [1, '#c9b384']]);
  for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(255,255,255,${0.55 - i * 0.07})`; g.lineWidth = 0.9; g.beginPath(); for (let x = 0; x <= 480; x += 6) { const y = 207 + Math.sin(x * 0.05 + i * 1.7) * 1.2; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  // arena seca
  S2.vg(g, 0, 216, 480, 54, [[0, '#d8c28e'], [0.3, '#ecdcae'], [1, '#d5bd87']]);
  S2.grain(g, 0, 216, 480, 54, 2600, r, ['rgba(255,255,255,0.4)', 'rgba(150,120,70,0.35)', 'rgba(255,240,200,0.3)'], 0.9);
  for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(150,120,70,0.14)'; g.lineWidth = 0.7; const ry = 222 + i * 4.2; g.beginPath(); g.moveTo(0, ry); g.quadraticCurveTo(120 + r() * 240, ry + (r() - 0.5) * 3, 480, ry + (r() - 0.5) * 2); g.stroke(); }
  for (let i = 0; i < 14; i++) { const fx = 20 + r() * 440, fy = 228 + r() * 38; g.fillStyle = 'rgba(110,85,50,0.3)'; g.beginPath(); g.ellipse(fx, fy, 2.2, 0.9, 0.2, 0, 7); g.ellipse(fx + 4.5, fy + 0.6, 2.2, 0.9, 0.2, 0, 7); g.fill(); }   // huellas
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#f4a6b8', '#fff', '#f2c4a0'][i % 3]; g.beginPath(); g.ellipse(30 + r() * 420, 226 + r() * 40, 1.4, 0.8, 0, 0, 7); g.fill(); }  // conchas
  // chiringuito de madera con techo de paja
  const cx = 338, cw = 112, cy = 204;
  S2.vg(g, cx, cy - 34, cw, 34, [[0, '#b8884e'], [1, '#7a5430']]);
  for (let x = cx; x < cx + cw; x += 4) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, cy - 34, 0.5, 34); }
  S2.vg(g, cx + 6, cy - 26, cw - 12, 12, [[0, '#2a1d14'], [1, '#100a06']]);
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#d8412c', '#f2c230', '#3aa84a', '#3a86d8'][i % 4]; g.fillRect(cx + 10 + i * 10, cy - 24, 3, 9); }
  S2.vg(g, cx + 4, cy - 14, cw - 8, 4, [[0, '#d9b078'], [1, '#8a6238']]);
  S2.poly(g, [[cx - 12, cy - 33], [cx + cw + 12, cy - 33], [cx + cw - 6, cy - 54], [cx + 6, cy - 54]], '#c8a460');
  for (let i = 0; i < 140; i++) { g.strokeStyle = r() < 0.5 ? '#e4c884' : '#8a6a30'; g.lineWidth = 0.5; const px = cx - 10 + r() * (cw + 20); g.beginPath(); g.moveTo(px, cy - 54 + r() * 4); g.lineTo(px + (px < cx + cw / 2 ? -1 : 1) * (1 + r() * 3), cy - 33 + r() * 2); g.stroke(); }
  S2.vg(g, cx - 12, cy - 35, cw + 24, 3, [[0, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0)']]);
  D.text(g, 'CHIRINGUITO', cx + cw / 2, cy - 44, 8, '#fff5d0', { stroke: '#5a3a14', lw: 2 });
  for (let x = cx; x < cx + cw; x += 7) { g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x + 3, cy - 31 + Math.sin(x) * 0.8, 0.9, 0, 7); g.fill(); }
  for (const sx of [cx + 14, cx + 38, cx + 66, cx + 90]) { g.fillStyle = '#3a2a1c'; g.fillRect(sx, cy - 6, 1.2, 6); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(sx + 0.6, cy - 7, 3.4, 1.2, 0, 0, 7); g.fill(); }
  // palmeras
  for (const [px, ph] of [[318, 66], [468, 74], [26, 58]]) { D.palm(g, px, 206, ph); }
  // sombrillas y toallas
  const umb = (ux, uy, c1, c2, s = 1) => {
    g.fillStyle = 'rgba(60,40,10,0.22)'; g.beginPath(); g.ellipse(ux + 14 * s, uy + 1, 22 * s, 3.2 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#d8d8d8'; g.fillRect(ux - 0.5, uy - 30 * s, 1.1, 30 * s);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(ux, uy - 32 * s); g.lineTo(ux - 21 * s + i * 5.25 * s, uy - 25 * s); g.lineTo(ux - 21 * s + (i + 1) * 5.25 * s, uy - 25 * s); g.fill(); }
    S2.vg(g, ux - 21 * s, uy - 33 * s, 42 * s, 9 * s, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(0,0,0,0.2)']]);
  };
  umb(96, 216, '#e8412c', '#fff', 1); umb(188, 212, '#2f86d8', '#fff', 0.85); umb(448, 222, '#f2b82b', '#fff', 1.05);
  for (const [tx, ty, c] of [[60, 226, '#e8412c'], [140, 224, '#2f86d8'], [236, 218, '#f2b82b'], [408, 232, '#3aa84a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 20, ty); g.lineTo(tx + 24, ty + 5); g.lineTo(tx - 4, ty + 5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 5; i++) g.fillRect(tx - 1 + i * 5, ty + 0.4, 1.8, 4.2); }
  S2.haze(g, 140, 30, '#e8fbff', 0.18);
};

// ============================================================
//  7 · MONTJUÏC (en lo alto de la montaña, al atardecer)
// ============================================================
STAGE_DRAW.montjuic = function (g) {
  const r = seeded(207);
  S2.sky(g, [[0, '#2f3d86'], [0.4, '#c8576e'], [0.75, '#ff9a58'], [1, '#ffd685']], 128, { x: 330, y: 114, r: 170, col: '#ffb860' }, 4, r, '#ffb08a');
  // mar al fondo + reflejo
  S2.vg(g, 0, 118, 480, 40, [[0, '#f0a56a'], [0.5, '#a9607a'], [1, '#4a4a82']]);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(255,220,160,${0.1 + r() * 0.3})`; g.fillRect(300 + r() * 70, 119 + r() * 36, 3 + r() * 14, 0.6); }
  // ciudad abajo (siluetas con ventanas encendidas)
  S2.skyline(g, 172, '#3b3768', r, 10, 42, '#ffd27a');
  // Sagrada Família y torre Glòries (siluetas)
  g.fillStyle = '#2e2a58'; for (const [sx, sh] of [[238, 36], [246, 44], [254, 40], [262, 48], [270, 34]]) { g.beginPath(); g.moveTo(sx - 2.4, 160); g.lineTo(sx - 1.6, 160 - sh + 6); g.lineTo(sx, 160 - sh); g.lineTo(sx + 1.6, 160 - sh + 6); g.lineTo(sx + 2.4, 160); g.fill(); }
  g.beginPath(); g.moveTo(350, 164); g.lineTo(350, 118); g.quadraticCurveTo(354, 100, 358, 118); g.lineTo(358, 164); g.fill();
  S2.haze(g, 120, 60, '#ff9a6a', 0.3);
  // teleférico: cable y torre
  g.strokeStyle = '#2a2230'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(40, 32); g.lineTo(450, 99); g.stroke();
  g.fillStyle = '#2a2230'; g.beginPath(); g.moveTo(244, 66); g.lineTo(240, 170); g.lineTo(248, 170); g.fill(); g.fillRect(236, 64, 18, 2.4);
  for (let y = 78; y < 168; y += 10) { g.strokeStyle = '#2a2230'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(241 + (y - 78) * 0.03, y); g.lineTo(247 - (y - 78) * 0.03, y + 10); g.moveTo(247 - (y - 78) * 0.03, y); g.lineTo(241 + (y - 78) * 0.03, y + 10); g.stroke(); }
  // torre de comunicaciones blanca (a la derecha)
  const tg = g.createLinearGradient(425, 0, 440, 0); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#c8b0b0');
  g.fillStyle = tg; g.beginPath(); g.moveTo(426, 190); g.quadraticCurveTo(430, 90, 436, 26); g.lineTo(438, 26); g.quadraticCurveTo(436, 100, 442, 190); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(437, 24, 3.4, 0, 7); g.fill(); S2.glow(g, 437, 24, 14, '#ffe0b0', 0.6);
  // castillo de Montjuïc a la izquierda
  const st = '#8a7966';
  S2.poly(g, [[-10, 204], [-10, 120], [24, 112], [24, 96], [64, 96], [64, 112], [170, 126], [190, 204]], shade(st, -0.1));
  S2.vg(g, -10, 112, 200, 92, [[0, shade(st, 0.18)], [1, shade(st, -0.35)]]);
  for (let y = 116; y < 204; y += 6) { g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(-10, y, 200, 0.5); for (let x = -10 + ((y / 6) % 2 ? 0 : 9); x < 190; x += 18) g.fillRect(x, y, 0.5, 6); }
  S2.poly(g, [[-10, 204], [-10, 120], [24, 112], [24, 96], [64, 96], [64, 112], [170, 126], [190, 204]], 'rgba(255,170,90,0.12)');
  for (let x = 24; x < 64; x += 9) { g.fillStyle = shade(st, 0.1); g.fillRect(x, 90, 5, 7); }
  for (let x = 72; x < 170; x += 11) { g.fillStyle = shade(st, 0.05); g.fillRect(x, 120 + (x - 72) * 0.055, 6, 7); }
  for (const [wx, wy] of [[36, 112], [48, 108], [92, 142], [118, 148], [144, 154]]) { g.fillStyle = '#17120e'; g.fillRect(wx, wy, 3, 7); }
  g.fillStyle = '#2a1e16'; g.fillRect(8, 170, 14, 34); g.beginPath(); g.arc(15, 170, 7, Math.PI, 0); g.fill();
  S2.hg(g, 164, 126, 26, 78, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]);
  S2.vg(g, 44, 78, 1.6, 20, [[0, '#ccc'], [1, '#666']]); g.fillStyle = '#c8202a'; g.fillRect(45.6, 78, 10, 6);
  // ladera con pinos
  S2.poly(g, [[0, 204], [0, 188], [110, 184], [240, 192], [380, 186], [480, 180], [480, 204]], '#2b4a30');
  for (const [px, py, s] of [[200, 196, 0.8], [226, 198, 0.6], [292, 196, 0.9], [330, 198, 0.7], [376, 196, 1], [412, 198, 0.75], [450, 196, 0.9]]) pine(g, px, py, s, r, '#2f5a33');
  // muro de piedra del mirador + suelo de losas de piedra
  S2.vg(g, 0, 201, 480, 28, [[0, '#cbb694'], [0.15, '#b8a07a'], [1, '#8c7656']]);
  for (let y = 205; y < 228; y += 7) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, 480, 0.6); for (let x = ((y / 7) % 2 ? 0 : 15); x < 480; x += 30) g.fillRect(x, y, 0.6, 7); }
  S2.vg(g, 0, 198, 480, 4, [[0, '#e8d6b0'], [1, '#bda680']]); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 198, 480, 0.6);
  for (const bx of [0, 80, 160, 240, 320, 400, 470]) { S2.hg(g, bx - 4, 190, 9, 10, [[0, '#e8d6b0'], [1, '#a38c66']]); }
  S2.grain(g, 0, 201, 480, 28, 380, r, ['rgba(0,0,0,0.14)', 'rgba(255,255,255,0.1)'], 0.9);
  S2.pavers(g, 229, { seed: 12, c1: '#bba886', c2: '#8d7a5a', slab: 34, rows: 5 });
  // pinos de primer plano, farola y banco
  pine(g, 14, 238, 1.5, r, '#2a5430'); pine(g, 468, 238, 1.4, r, '#2a5430');
  S2.castShadow(g, 2, 24, 236, 266, 46, 0.2); S2.castShadow(g, 456, 24, 236, 266, 46, 0.2);
  S2.lamp(g, 100, 238, 66, { col: '#2a2a30', on: true }); S2.lamp(g, 380, 238, 66, { col: '#2a2a30', on: true });
  S2.bench(g, 134, 238, 30); S2.bench(g, 318, 238, 30);
  S2.person(g, 262, 212, '#c0392b', '#2c3e50', 0.6, '#c99470', '#111', { bag: '#d35400' }); S2.person(g, 275, 212, '#f1c40f', '#34495e', 0.56, '#e8c09a', '#6a3a1a');
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(255,170,110,0.2)'; g.fillRect(0, 0, 480, 270); g.restore();
};

// ============================================================
//  8 · LAS RAMBLAS (monumento a Colom al fondo, plátanos y quioscos)
// ============================================================
STAGE_DRAW.ramblas = function (g) {
  const r = seeded(208);
  S2.sky(g, [[0, '#4d9be6'], [0.6, '#b4daf2'], [1, '#fbf0d4']], 205, { x: 300, y: 60, r: 120, col: '#fff3c0' }, 5, r);
  S2.skyline(g, 198, '#a0a8b8', r, 14, 40);
  // monumento a Colom (columna con estatua) al fondo
  g.save(); g.translate(240, 200); g.scale(1.05, 1.05);
  S2.vg(g, -14, -14, 28, 14, [[0, '#cfc6b4'], [1, '#8f8672']]); S2.vg(g, -9, -24, 18, 10, [[0, '#d8cfbc'], [1, '#948a76']]);
  S2.hg(g, -3.4, -112, 6.8, 88, [[0, '#e8dfca'], [0.6, '#bdb39a'], [1, '#8a8068']]);
  for (let y = -108; y < -26; y += 6) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(-3.4, y, 6.8, 0.5); }
  S2.vg(g, -6, -121, 12, 9, [[0, '#d0c6b0'], [1, '#8e846e']]); g.fillStyle = '#4a5a50'; g.fillRect(-1.6, -138, 3.2, 17); g.beginPath(); g.arc(0, -140, 2, 0, 7); g.fill(); g.fillRect(-3, -134, 7, 1.4);
  g.restore();
  S2.haze(g, 110, 90, '#fff4dc', 0.35);
  // fachadas en perspectiva, a ambos lados del paseo
  const f = (x, s, w, h, base, seed, a, o = {}) => {
    g.save(); g.translate(x, 204); g.scale(s, s);
    S2.facade(g, Object.assign({ x: 0, y: -h, w, h, base, r: seeded(seed), fh: 26, cw: 22, ww: 11, wh: 16, groundH: 30, balcony: true, shut: '#4a7a56', sill: '#efe5cc', trim: shade(base, 0.3), lit: 0.1, flaps: '#4a7a56' }, o));
    g.restore();
    if (a) { g.fillStyle = `rgba(250,240,220,${a})`; g.fillRect(x, 0, w * s, 204); }
  };
  f(196, 0.42, 40, 150, '#e6c9a0', 31, 0.36); f(268, 0.42, 40, 150, '#d6c0a0', 32, 0.36);
  f(118, 0.64, 100, 198, '#e8d0a4', 33, 0.18); f(298, 0.64, 100, 198, '#d8b890', 34, 0.18);
  f(-14, 1, 176, 200, '#e3cba0', 35, 0); f(326, 1, 172, 204, '#d7b48c', 36, 0);
  // quioscos de flores y prensa
  const kiosk = (kx, col, fl) => {
    S2.vg(g, kx, 184, 46, 20, [[0, shade(col, 0.1)], [1, shade(col, -0.3)]]); S2.poly(g, [[kx - 4, 184], [kx + 50, 184], [kx + 44, 174], [kx + 2, 174]], shade(col, -0.15));
    g.fillStyle = '#e8e0cc'; g.fillRect(kx - 4, 184, 54, 2); S2.vg(g, kx + 4, 188, 38, 14, [[0, '#2a2218'], [1, '#14100a']]);
    if (fl) for (let i = 0; i < 26; i++) { g.fillStyle = ['#e84a6a', '#f2c230', '#fff', '#c15fe0', '#ff8a3a'][i % 5]; g.beginPath(); g.arc(kx + 6 + (i * 1.5) % 36, 196 + ((i * 7) % 6), 1.3, 0, 7); g.fill(); }
    else for (let i = 0; i < 6; i++) { g.fillStyle = ['#d8412c', '#2f86d8', '#f2c230'][i % 3]; g.fillRect(kx + 6 + i * 6, 190, 4.5, 9); }
  };
  kiosk(64, '#3a7a52', true); kiosk(372, '#3a5a8a', false);
  // plátanos enormes a los lados (techo de hojas)
  S2.tree(g, 104, 206, 1.1, r, { leaf: '#5c9a32', ht: 62, cr: 40, n: 40 }); S2.tree(g, 378, 206, 1.1, r, { leaf: '#5c9a32', ht: 62, cr: 40, n: 40 });
  for (let i = 0; i < 16; i++) { S2.tree(g, -10 + i * 33, 24 + (i % 3) * 6, 0.7, r, { leaf: '#4f8a2c', ht: 0, cr: 32, n: 16, trunk: '#6e5a42' }); }
  // suelo ondulado de la Rambla
  S2.vg(g, 0, 204, 480, 66, [[0, '#cfcabf'], [1, '#bdb8ab']]);
  for (let k = 0; k < 26; k++) {
    const t0 = k / 26, t1 = (k + 1) / 26, ya = 204 + 66 * Math.pow(t0, 1.35), yb = 204 + 66 * Math.pow(t1, 1.35);
    const amp = 1.2 + t0 * 4, fr = 0.028 - t0 * 0.012;
    g.fillStyle = k % 2 ? 'rgba(90,86,80,0.28)' : 'rgba(255,255,255,0.2)';
    g.beginPath(); for (let x = 0; x <= 480; x += 6) { const y = ya + Math.sin(x * fr + k * 0.9) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    for (let x = 480; x >= 0; x -= 6) g.lineTo(x, yb + Math.sin(x * fr + (k + 1) * 0.9) * amp); g.fill();
  }
  S2.grain(g, 0, 204, 480, 66, 1500, r, ['rgba(0,0,0,0.1)', 'rgba(255,255,255,0.1)'], 0.9);
  S2.castShadow(g, 74, 34, 204, 262, 34, 0.2); S2.castShadow(g, 372, 40, 204, 262, 34, 0.2);
  for (const lx of [150, 330]) S2.lamp(g, lx, 238, 76, { col: '#2f3d36', double: true });
  S2.bench(g, 36, 238, 30); S2.bench(g, 420, 238, 30);
  for (const px of [20, 200, 290, 460]) S2.bollard(g, px, 241);
  S2.person(g, 214, 213, '#e67e22', '#2c3e50', 0.62, '#e8c09a', '#2a1a10', { bag: '#222' }); S2.person(g, 262, 213, '#2980b9', '#34495e', 0.58, '#a07050', '#111');
  S2.haze(g, 196, 40, '#fff3d6', 0.12);
};

// ============================================================
//  9 · BARRI GÒTIC (callejón de piedra con puente gótico)
// ============================================================
STAGE_DRAW.gotic = function (g) {
  const r = seeded(209), VX = 240, VY = 128;
  S2.vg(g, 0, 0, 480, 270, [[0, '#46526c'], [0.3, '#a8896c'], [1, '#3a2c22']]);
  // fondo: muro lejano con portal iluminado y rosetón
  const bx0 = 168, bx1 = 312;
  S2.vg(g, bx0, 30, bx1 - bx0, 176, [[0, '#9a8268'], [1, '#6a5640']]);
  for (let y = 34; y < 206; y += 7) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(bx0, y, bx1 - bx0, 0.5); for (let x = bx0 + ((y / 7) % 2 ? 0 : 8); x < bx1; x += 16) g.fillRect(x, y, 0.5, 7); }
  g.fillStyle = '#ffd896'; g.beginPath(); g.moveTo(222, 204); g.lineTo(222, 160); g.arc(240, 160, 18, Math.PI, 0); g.lineTo(258, 204); g.fill();
  S2.glow(g, 240, 175, 60, '#ffc870', 0.6);
  S2.vg(g, 224, 150, 32, 54, [[0, '#fff0c0'], [1, '#e8a050']]);
  g.strokeStyle = '#5a4630'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(222, 204); g.lineTo(222, 160); g.arc(240, 160, 18, Math.PI, 0); g.lineTo(258, 204); g.stroke();
  g.fillStyle = '#3a2c20'; g.beginPath(); g.arc(240, 120, 14, 0, 7); g.fill(); S2.vg(g, 228, 108, 24, 24, [[0, '#ffe0a0'], [1, '#c87a3a']]);
  g.save(); g.beginPath(); g.arc(240, 120, 12, 0, 7); g.clip(); g.strokeStyle = '#3a2c20'; g.lineWidth = 1; for (let a = 0; a < 6.28; a += 0.785) { g.beginPath(); g.moveTo(240, 120); g.lineTo(240 + Math.cos(a) * 14, 120 + Math.sin(a) * 14); g.stroke(); } g.restore();
  S2.haze(g, 40, 170, '#ffcf9a', 0.18);
  // puente gótico que cruza la calle
  S2.vg(g, 150, 20, 180, 38, [[0, '#b39a78'], [1, '#7a6648']]);
  for (let y = 22; y < 58; y += 5) { g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(150, y, 180, 0.5); for (let x = 150 + ((y / 5) % 2 ? 0 : 6); x < 330; x += 12) g.fillRect(x, y, 0.5, 5); }
  for (let x = 152; x < 330; x += 8) { g.fillStyle = '#c4ab88'; g.fillRect(x, 14, 4.5, 7); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x + 3.6, 14, 0.9, 7); }
  g.fillStyle = '#d0b896'; g.fillRect(148, 20, 184, 3); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(148, 23, 184, 1.4);
  for (const wx of [176, 214, 266, 304]) { g.fillStyle = '#2a1d14'; g.beginPath(); g.moveTo(wx - 4, 52); g.lineTo(wx - 4, 38); g.arc(wx, 38, 4, Math.PI, 0); g.lineTo(wx + 4, 52); g.fill(); g.fillStyle = '#e8a860'; g.beginPath(); g.moveTo(wx - 2.6, 52); g.lineTo(wx - 2.6, 38.5); g.arc(wx, 38.5, 2.6, Math.PI, 0); g.lineTo(wx + 2.6, 52); g.fill(); g.fillStyle = '#2a1d14'; g.fillRect(wx - 0.3, 36, 0.6, 16); }
  g.fillStyle = '#1a1208'; g.beginPath(); g.moveTo(190, 58); g.quadraticCurveTo(240, 42, 290, 58); g.lineTo(290, 60); g.lineTo(190, 60); g.fill();
  S2.vg(g, 150, 58, 180, 6, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]);
  // muros laterales en perspectiva (sillares que se juntan hacia el centro)
  const wall = (side) => {
    const s = side, xe = s < 0 ? 0 : 480, xf = s < 0 ? 152 : 328;
    const topN = -14, botN = 272, topF = 58, botF = 206;
    const N = 12, M = 15;
    for (let i = 0; i < N; i++) {
      const u0 = 1 - Math.pow(1 - i / N, 1.7), u1 = 1 - Math.pow(1 - (i + 1) / N, 1.7);
      const x0 = xe + (xf - xe) * u0, x1 = xe + (xf - xe) * u1;
      const t0 = topN + (topF - topN) * u0, t1 = topN + (topF - topN) * u1, b0 = botN + (botF - botN) * u0, b1 = botN + (botF - botN) * u1;
      for (let j = 0; j < M; j++) {
        const c0 = j / M, c1 = (j + 1) / M + (i % 2 ? 0.01 : 0);
        const ja = c0 + (i % 2 ? 0.5 / M : 0), jb = c1 + (i % 2 ? 0.5 / M : 0);
        if (jb > 1.02 || ja < -0.02) {}
        const ya0 = t0 + (b0 - t0) * ja, ya1 = t1 + (b1 - t1) * ja, yb0 = t0 + (b0 - t0) * jb, yb1 = t1 + (b1 - t1) * jb;
        const shadeAmt = (r() - 0.5) * 0.12 - u0 * 0.22;
        S2.poly(g, [[x0, ya0], [x1, ya1], [x1, yb1], [x0, yb0]], shade('#a8906e', shadeAmt));
        g.strokeStyle = 'rgba(40,28,16,0.45)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x0, ya0); g.lineTo(x1, ya1); g.stroke();
        g.beginPath(); g.moveTo(x1, ya1); g.lineTo(x1, yb1); g.stroke();
      }
    }
    // luz del farol y sombra de la esquina cercana
    S2.hg(g, s < 0 ? 0 : 400, 0, 80, 270, s < 0 ? [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']] : [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]);
  };
  g.save(); g.beginPath(); g.rect(0, 0, 480, 270); g.clip();
  wall(-1); wall(1); g.restore();
  // estelades colgadas de pared a pared
  for (const [y0, sag] of [[62, 10], [86, 12]]) {
    g.strokeStyle = '#2a1d14'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(152, y0 - 4); g.quadraticCurveTo(240, y0 + sag, 328, y0 - 4); g.stroke();
    for (let i = 1; i < 12; i++) { const t = i / 12, x = 152 + 176 * t, y = (y0 - 4) * (1 - t) * (1 - t) + 2 * (y0 + sag) * t * (1 - t) + (y0 - 4) * t * t; g.fillStyle = ['#d8312b', '#f2c230', '#2f6bd8', '#fff'][i % 4]; g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x + 2.4, y); g.lineTo(x, y + 6); g.fill(); }
  }
  // faroles de gas en las paredes
  for (const lx of [118, 362]) {
    g.fillStyle = '#1a1612'; g.fillRect(lx - 12 * Math.sign(lx - 240), 148, 12, 1.4); g.fillRect(lx - 0.6, 146, 1.2, 18);
    g.fillStyle = '#26211c'; g.beginPath(); g.moveTo(lx - 5, 142); g.lineTo(lx + 5, 142); g.lineTo(lx + 3.6, 138); g.lineTo(lx - 3.6, 138); g.fill();
    S2.vg(g, lx - 4, 142, 8, 12, [[0, '#fff2c4'], [1, '#ffb050']]); g.fillStyle = '#26211c'; g.fillRect(lx - 4.4, 154, 8.8, 1.6);
  }
  // macetas colgantes y ropa tendida
  for (const [px, py] of [[28, 100], [66, 92], [418, 98], [452, 88]]) { g.fillStyle = '#8a4a2a'; g.fillRect(px, py, 9, 6); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f8f3f' : '#2b6f2d'; g.beginPath(); g.arc(px + 1.5 + i, py - 1 + (i % 2), 2.2, 0, 7); g.fill(); } g.fillStyle = '#e8416a'; g.fillRect(px + 2, py - 3, 1.4, 1.4); g.fillRect(px + 6, py - 2, 1.4, 1.4); }
  // adoquines en perspectiva
  S2.vg(g, 0, 204, 480, 66, [[0, '#6a5a4a'], [1, '#4a3c30']]);
  for (let k = 0; k < 11; k++) {
    const t0 = k / 11, t1 = (k + 1) / 11, ya = 204 + 66 * Math.pow(t0, 1.5), yb = 204 + 66 * Math.pow(t1, 1.5), sw = 9 + t1 * 22, off = (k % 2) * sw / 2;
    for (let x = ((240 + off) % sw) - sw; x < 480 + sw; x += sw) {
      const lum = (r() - 0.5) * 0.25; const gr = g.createLinearGradient(0, ya, 0, yb); gr.addColorStop(0, shade('#8a7a68', lum + 0.1)); gr.addColorStop(1, shade('#8a7a68', lum - 0.12));
      g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(x + 0.7, ya + 0.5, sw - 1.4, yb - ya - 1, 2) : g.rect(x + 0.7, ya + 0.5, sw - 1.4, yb - ya - 1); g.fill();
    }
  }
  S2.grain(g, 0, 204, 480, 66, 900, r, ['rgba(0,0,0,0.18)', 'rgba(255,230,180,0.1)'], 0.9);
  S2.glow(g, 240, 214, 130, '#ffc070', 0.22);                                        // luz cálida del portal en el suelo
  S2.vg(g, 0, 204, 480, 66, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,2,0.45)']]);
  S2.person(g, 205, 214, '#3a3a44', '#222', 0.6, '#c99470', '#111'); S2.person(g, 262, 214, '#a83a2a', '#2c3e50', 0.57, '#e8c09a', '#6a3a1a');
};

// ============================================================
//  10 · PASSEIG DE GRÀCIA (modernismo, panot de flor y taxis)
// ============================================================
STAGE_DRAW.gracia = function (g) {
  const r = seeded(210);
  S2.sky(g, [[0, '#4a8fd8'], [0.5, '#e8b896'], [0.85, '#ffd9a0'], [1, '#fff0cc']], 205, { x: 90, y: 90, r: 130, col: '#ffc878' }, 4, r, '#ffd9bd');
  S2.skyline(g, 198, '#a89aa0', r, 14, 44);
  S2.haze(g, 120, 80, '#ffe2b8', 0.35);
  // fachadas clásicas a los lados
  const side = (x, w, base, seed) => S2.facade(g, { x, y: 34, w, h: 170, base, r: seeded(seed), fh: 26, cw: 22, ww: 11, wh: 16, groundH: 32, balcony: true, shut: '#3d5a48', sill: '#f0e6cc', trim: shade(base, 0.3), lit: 0.12, sky1: '#ffd9a8', sky2: '#b48a8a', iron: '#15181a' });
  side(-12, 168, '#e6d2ac', 41); side(332, 160, '#dcc09a', 42);
  // edificio modernista central: mosaico ondulado, balcones de hueso y tejado de escamas
  const bx = 156, bw = 180;
  const wave = (x) => 30 + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11) * 2;
  g.save(); g.beginPath(); g.moveTo(bx, 204); g.lineTo(bx, wave(bx)); for (let x = bx; x <= bx + bw; x += 3) g.lineTo(x, wave(x)); g.lineTo(bx + bw, 204); g.closePath(); g.clip();
  S2.vg(g, bx, 20, bw, 190, [[0, '#4fc0c8'], [0.35, '#3a8ac8'], [0.7, '#4aa890'], [1, '#2a6a8a']]);
  for (let y = 22; y < 204; y += 4) for (let x = bx - 2; x < bx + bw + 2; x += 4) {
    const hue = 175 + Math.sin(x * 0.05 + y * 0.03) * 38 + (r() - 0.5) * 18;
    g.fillStyle = `hsl(${hue},${55 + r() * 25}%,${42 + Math.sin(y * 0.06) * 8 + r() * 10}%)`; g.beginPath(); g.arc(x + (Math.floor(y / 4) % 2) * 2, y, 2.3, 0, 7); g.fill();
  }
  S2.hg(g, bx, 20, bw, 190, [[0, 'rgba(255,255,255,0.28)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,20,50,0.4)']]);
  g.restore();
  // tejado de escamas y torrecilla
  g.save(); g.beginPath(); g.moveTo(bx - 4, wave(bx)); for (let x = bx - 4; x <= bx + bw + 4; x += 3) g.lineTo(x, wave(x) - 2); g.lineTo(bx + bw + 4, wave(bx + bw) + 10); g.lineTo(bx - 4, wave(bx) + 10); g.closePath(); g.clip();
  for (let x = bx - 6; x < bx + bw + 6; x += 5) for (let y = 14; y < 50; y += 4) { g.fillStyle = `hsl(${280 + (x + y) % 60},45%,${38 + ((x * y) % 12)}%)`; g.beginPath(); g.arc(x + (y / 4 % 2) * 2.5, y, 3, 0, Math.PI); g.fill(); }
  g.restore();
  g.fillStyle = '#e8d6a8'; g.beginPath(); g.moveTo(236, 28); g.lineTo(242, 6); g.lineTo(248, 28); g.fill(); g.fillStyle = '#d8312b'; g.beginPath(); g.arc(242, 7, 3.2, 0, 7); g.fill();
  // balcones con forma de antifaz (óvalos claros) y ventanas orgánicas
  for (let f = 0; f < 4; f++) for (let c = 0; c < 5; c++) {
    const x = bx + 14 + c * 33 + (f % 2) * 6, y = 54 + f * 36;
    S2.vg(g, x - 9, y + 12, 18, 6, [[0, '#f6ecd2'], [1, '#b8a888']]);
    g.fillStyle = '#1b2428'; g.beginPath(); g.ellipse(x, y + 4, 8, 11, 0, 0, 7); g.fill();
    S2.vg(g, x - 6.6, y - 6, 13.2, 20, [[0, '#a8d0e8'], [1, '#3a5a74']]);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(x - 6.6, y + 6); g.lineTo(x, y - 6); g.lineTo(x + 3, y - 6); g.lineTo(x - 6.6, y + 12); g.fill();
    g.fillStyle = '#f2e8cc'; g.beginPath(); g.ellipse(x - 5.4, y + 14, 2, 3, 0, 0, 7); g.ellipse(x + 5.4, y + 14, 2, 3, 0, 0, 7); g.fill();
  }
  // planta baja con columnas óseas y escaparates
  S2.vg(g, bx, 188, bw, 16, [[0, '#d8c8a0'], [1, '#a89870']]);
  for (let c = 0; c < 6; c++) { const x = bx + 12 + c * 30; S2.hg(g, x - 3, 188, 6, 16, [[0, '#fbf3dc'], [1, '#b0a07c']]); g.fillStyle = '#1c2428'; g.fillRect(x + 4, 192, 20, 12); S2.vg(g, x + 4.6, 192.6, 18.8, 11, [[0, '#ffe7b0'], [1, '#c98a46']]); }
  S2.hg(g, bx + bw - 10, 20, 10, 190, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.32)']]);
  // escaparates de los edificios laterales
  S2.shop(g, 20, 176, 110, 28, { r, awning: ['#7a1f2a', '#e8dcc0'], frame: '#1a1412' });
  S2.shop(g, 352, 176, 110, 28, { r, awning: ['#1f3a5a', '#e8dcc0'], frame: '#1a1412' });
  S2.tree(g, 30, 206, 0.9, r, { leaf: '#6b9a36', ht: 40, cr: 28, n: 26 }); S2.tree(g, 452, 206, 0.9, r, { leaf: '#6b9a36', ht: 40, cr: 28, n: 26 });
  S2.ground(g, { seed: 10, far1: '#cfc6b4', far2: '#aba08c', road: { c1: '#4e4b4a', c2: '#363433', manhole: 70 }, pav: { c1: '#b2ada2', c2: '#948f84', slab: 22, rows: 7 }, shadow: [[-12, 70], [340, 70]] });
  // baldosas "panot" con flor encima de la acera cercana
  for (let k = 0; k < 7; k++) {
    const t0 = k / 7, ya = 233.4 + 36.6 * Math.pow(t0, 1.35), yb = 233.4 + 36.6 * Math.pow((k + 1) / 7, 1.35), sw = 22 * (1 + (k + 1) / 7 * 1.7), off = (k % 2) * sw / 2;
    for (let x = ((240 + off) % sw) - sw; x < 480 + sw; x += sw) {
      const cxx = x + sw / 2, cyy = (ya + yb) / 2, rr = Math.min(sw, yb - ya) * 0.28;
      g.fillStyle = 'rgba(0,0,0,0.13)'; for (let a = 0; a < 4; a++) { g.beginPath(); g.ellipse(cxx + Math.cos(a * 1.571) * rr * 0.85, cyy + Math.sin(a * 1.571) * rr * 0.5, rr * 0.55, rr * 0.32, a * 1.571 * 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(cxx, cyy, rr * 0.4, rr * 0.25, 0, 0, 7); g.fill();
    }
  }
  S2.car(g, 70, 225.6, '#e8c53a', { s: 0.78, taxi: true }); S2.car(g, 400, 225.6, '#1d1d22', { s: 0.78, flip: true });
  // farola-banco modernista (diseño de hierro con dos faroles)
  for (const lx of [92, 388]) {
    S2.bench(g, lx - 18, 238, 36);
    g.fillStyle = '#1a1c1e'; g.fillRect(lx - 1, 192, 2, 46); g.fillRect(lx - 14, 196, 28, 1.4);
    for (const sx of [-1, 1]) { g.fillRect(lx + sx * 13 - 0.6, 188, 1.2, 10); S2.vg(g, lx + sx * 13 - 3, 182, 6, 8, [[0, '#fff3c4'], [1, '#e8b060']]); g.fillStyle = '#1a1c1e'; g.beginPath(); g.moveTo(lx + sx * 13 - 4, 182); g.lineTo(lx + sx * 13 + 4, 182); g.lineTo(lx + sx * 13, 178); g.fill(); }
  }
  S2.person(g, 210, 212, '#16a085', '#2c3e50', 0.6, '#e8c09a', '#6a3a1a', { bag: '#7a1f2a' }); S2.person(g, 276, 212.5, '#d35400', '#222', 0.58, '#a07050', '#111');
  S2.haze(g, 196, 44, '#ffe0b0', 0.12);
};
