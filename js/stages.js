// ============================================================
//  Mundos (escenarios). Se dibujan por código una vez y se guardan.
// ============================================================
'use strict';

const STAGE_CACHE = {};

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- utilidades de dibujo ----------
const D = {
  sky(g, top, mid, bot, h = 200) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, GAME.W, h);
  },
  rect(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); },
  text(g, txt, x, y, size, fill, opts = {}) {
    g.save();
    g.font = `${opts.weight || 'bold'} ${size}px ${opts.font || "Impact, 'Arial Black', sans-serif"}`;
    g.textAlign = opts.align || 'center'; g.textBaseline = 'middle';
    if (opts.glow) { g.shadowColor = opts.glow; g.shadowBlur = opts.blur || 8; }
    if (opts.stroke) { g.strokeStyle = opts.stroke; g.lineWidth = opts.lw || 2; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
    g.restore();
  },
  // fachada del Eixample: ventanas con balcones de hierro y persianas
  eixampleFacade(g, x, y, w, h, base, shutter, rnd) {
    D.rect(g, base, x, y, w, h);
    const patina = seeded(107 + Math.abs(x));
    const wall = g.createLinearGradient(x, y, x + w, y + h);
    wall.addColorStop(0, '#ffefac77'); wall.addColorStop(0.65, '#80384238'); wall.addColorStop(1, '#281e4877');
    D.rect(g, wall, x, y, w, h);
    S2.grain(g, x, y, w, h, 1200, patina, ['#30162a20', '#ffffe533'], 0.8);
    for (let fy = y + 6; fy < y + h - 20; fy += 26) {
      D.rect(g, '#55273749', x, fy, w, 1.8);
      D.rect(g, '#fff3d689', x, fy - 1, w, 1);
    }
    D.rect(g, '#25152e55', x + w - 5, y, 5, h);
    D.rect(g, '#fff1be80', x + w - 6, y, 1, h);
    D.rect(g, shade(base, -0.25), x, y, w, 3);           // cornisa
    for (let fy = y + 10; fy < y + h - 34; fy += 26) {
      for (let fx = x + 8; fx < x + w - 14; fx += 22) {
        D.rect(g, shade(base, -0.45), fx, fy, 12, 18);    // hueco
        const open = rnd() < 0.5;
        D.rect(g, shutter, fx + 1, fy + 1, 10, open ? 7 : 16); // persiana
        if (!open) for (let ly = fy + 3; ly < fy + 17; ly += 2) D.rect(g, shade(shutter, -0.2), fx + 1, ly, 10, 0.6);
        else { D.rect(g, rnd() < 0.5 ? '#ffd88a' : '#3a3046', fx + 1, fy + 8, 10, 9); }
        D.rect(g, '#25142880', fx, fy, 2, 17);
        D.rect(g, '#fff3bfaa', fx - 1, fy - 1, 14, 1);
        if (open) D.rect(g, '#261831aa', fx + 5.5, fy + 8, 1, 9);
        g.fillStyle = '#29173152'; g.beginPath();
        g.moveTo(fx - 3, fy + 19); g.lineTo(fx + 15, fy + 19);
        g.lineTo(fx + 20, fy + 24); g.lineTo(fx + 2, fy + 24); g.fill();
        // balcón de hierro
        D.rect(g, shade(base, -0.15), fx - 3, fy + 17, 18, 2);
        g.strokeStyle = '#1a1a1a'; g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(fx - 3, fy + 11); g.lineTo(fx + 15, fy + 11); g.stroke();
        if (patina() < 0.34) {
          D.rect(g, '#994531', fx - 1, fy + 13, 9, 4);
          for (let j = 0; j < 13; j++) {
            g.fillStyle = ['#1e453b', '#4b743d', '#88a54f', '#df4653'][j % 4];
            g.beginPath(); g.arc(fx - 2 + patina() * 10, fy + 10 + patina() * 4, 1.3, 0, Math.PI * 2); g.fill();
          }
        }
        for (let bx = fx - 3; bx <= fx + 15; bx += 2.5) { g.beginPath(); g.moveTo(bx, fy + 11); g.lineTo(bx, fy + 17); g.stroke(); }
      }
    }
  },
  tree(g, x, y, s, leaf = '#2f6b2a', trunk = '#5a3d22') {
    S2.tree(g, x, y, s * 0.62, seeded(Math.floor(x * 13 + y)), { leaf, trunk, ht: 52, cr: 30 });
  },
  palm(g, x, y, h) {
    const r = seeded(Math.floor(421 + x));
    g.save(); g.translate(x, y); g.scale(h / 70, h / 70);
    S2.poly(g, [[-3, 0], [1,-36], [0,-70], [3,-70], [5,-36], [3,0]], '#755039');
    for (let i = 0; i < 21; i++) D.rect(g, '#eab07688', -2 + Math.sin(i / 10) * 3, -i * 3.2, 4, 1);
    for (let i = 0; i < 13; i++) {
      const dx = (i % 2 ? 1 : -1) * (14 + r() * 23), dy = r() * 34 - 16;
      const col = ['#184934','#34693b','#588744','#719945'][i % 4];
      for (let j = 0; j < 26; j++) {
        const k = j / 26, xx = 2 + dx * k, yy = -70 + dy * k - 48 * k * (1 - k);
        const len = 2 + 8 * Math.sin(k * Math.PI) * (0.65 + r() * 0.55);
        S2.poly(g, [[xx, yy], [xx + dx / 20, yy + (dy - 48 + 96 * k) / 20], [xx + dx * 0.11, yy + len]], col);
      }
    }
    g.restore();
  },
  lamp(g, x, y, h) {
    D.rect(g, '#1d1d22', x - 1, y - h, 2.5, h);
    D.rect(g, '#1d1d22', x - 1, y - h, 12, 2);
    D.rect(g, '#2a2a30', x + 8, y - h + 1, 6, 4);
  },
  bench(g, x, y, w = 40) {
    D.rect(g, '#6a4a2a', x, y - 12, w, 3); D.rect(g, '#6a4a2a', x, y - 20, w, 3);
    D.rect(g, '#7a5a3a', x, y - 8, w, 2);
    D.rect(g, '#2a2a2a', x + 3, y - 8, 2, 8); D.rect(g, '#2a2a2a', x + w - 5, y - 8, 2, 8);
  },
  person(g, x, y, top, pants, skin = '#c99470', seated = false, hair = '#2a1a10') {
    const legY = seated ? y - 8 : y;
    D.rect(g, pants, x - 4, legY - 14, 8, seated ? 6 : 14);
    if (seated) D.rect(g, pants, x + 2, legY - 8, 3, 8);
    D.rect(g, top, x - 5, legY - 30, 10, 17);
    g.fillStyle = skin; g.beginPath(); g.arc(x, legY - 35, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = hair; g.beginPath(); g.arc(x, legY - 37, 5, Math.PI, Math.PI * 2); g.fill();
  },
  panot(g, y0) {
    // baldosa de flor de Barcelona
    D.rect(g, '#9a9a96', 0, y0, GAME.W, GAME.H - y0);
    for (let y = y0; y < GAME.H; y += 10) for (let x = (y / 10) % 2 ? 0 : 5; x < GAME.W; x += 10) {
      D.rect(g, '#8a8a86', x, y, 10, 0.6); D.rect(g, '#8a8a86', x, y, 0.6, 10);
      g.fillStyle = '#80807c';
      for (const [ox, oy] of [[3, 3], [7, 3], [3, 7], [7, 7]]) { g.beginPath(); g.arc(x + ox, y + oy, 1.4, 0, Math.PI * 2); g.fill(); }
    }
  },
  asphalt(g, y0, col = '#3a3a40') {
    D.rect(g, col, 0, y0, GAME.W, GAME.H - y0);
    const r = seeded(99);
    for (let i = 0; i < 300; i++) D.rect(g, r() < 0.5 ? shade(col, 0.08) : shade(col, -0.1), r() * GAME.W, y0 + r() * (GAME.H - y0), 1, 1);
  },
  floorLines(g, y0) { D.rect(g, '#ffffff22', 0, y0, GAME.W, 1); D.rect(g, '#00000033', 0, y0 + 1, GAME.W, 2); },
  neon(g, txt, x, y, size, col, opts = {}) {
    D.text(g, txt, x, y, size, '#ffffff', Object.assign({ glow: col, blur: 10, stroke: col, lw: 2.5 }, opts));
  },
  bulbs(g, x, y, w, h, col = '#ffe08a') {
    for (let i = x; i <= x + w; i += 5) { D.rect(g, col, i, y, 1.6, 1.6); D.rect(g, col, i, y + h, 1.6, 1.6); }
    for (let j = y; j <= y + h; j += 5) { D.rect(g, col, x, j, 1.6, 1.6); D.rect(g, col, x + w, j, 1.6, 1.6); }
  },
  bricks(g, x, y, w, h, col) {
    D.rect(g, col, x, y, w, h);
    for (let yy = y; yy < y + h; yy += 5) {
      D.rect(g, shade(col, -0.25), x, yy, w, 0.7);
      for (let xx = x + ((yy / 5) % 2 ? 0 : 5); xx < x + w; xx += 10) D.rect(g, shade(col, -0.25), xx, yy, 0.7, 5);
    }
  },
};

// ---------- cada mundo ----------
const STAGE_DRAW = {
  calle(g) {
    const r = seeded(11);
    D.sky(g, '#1b1036', '#4a2a5a', '#e07a4a', 70);
    D.eixampleFacade(g, -10, 18, 170, 210, '#d9c3a0', '#3d6b4a', r);
    D.eixampleFacade(g, 160, 6, 160, 222, '#c9a888', '#7a4a2a', r);
    D.eixampleFacade(g, 320, 22, 170, 206, '#e0cfae', '#3d6b4a', r);
    // Última luz de la tarde, sombra diagonal de las casas de enfrente.
    const dusk = g.createLinearGradient(0, 0, 0, 198);
    dusk.addColorStop(0, '#fe9c5133'); dusk.addColorStop(1, '#27184aaa');
    D.rect(g, dusk, 0, 0, 480, 198);
    g.fillStyle = '#25153e55'; g.beginPath(); g.moveTo(0, 52); g.lineTo(225, 194);
    g.lineTo(0, 194); g.fill();
    // Guirnalda con bombillas y casquillos.
    for (let i = 0; i < 3; i++) {
      const x = i * 160, y = 82 + (i % 2) * 10;
      g.strokeStyle = '#211829'; g.lineWidth = 1.3; g.beginPath();
      g.moveTo(x, y); g.quadraticCurveTo(x + 80, 137, x + 160, 174 - y); g.stroke();
      for (let j = 1; j < 10; j++) {
        const u = j / 10, bx = x + 160 * u;
        const by = y * (1 - u) ** 2 + 274 * u * (1 - u) + (174 - y) * u ** 2;
        D.rect(g, '#26182f', bx - 1, by, 2, 4);
        S2.glow(g, bx, by + 5, 11, '#ffaf45', 0.55);
        g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(bx, by + 5, 1.65, 0, Math.PI * 2); g.fill();
      }
    }
    // bajos: persianas de tienda con grafitis
    for (const [x, w, c] of [[0, 150, '#7a7a80'], [170, 130, '#6a6a72'], [330, 150, '#7a7a80']]) {
      D.rect(g, '#2a2228', x - 4, 192, w + 8, 36);
      D.rect(g, c, x, 196, w, 32);
      for (let y = 198; y < 228; y += 3) D.rect(g, shade(c, -0.18), x, y, w, 0.7);
    }
    D.text(g, 'MTHRS', 75, 212, 16, '#ff3d7f', { stroke: '#1a0a1a', lw: 3 });
    D.text(g, 'XOSKI', 235, 210, 13, '#3df2ff', { stroke: '#0a1a2a', lw: 3 });
    D.text(g, 'EL MIRA', 405, 213, 12, '#ffd000', { stroke: '#2a1a00', lw: 3 });
    for (const x of [0, 170, 330]) {
      const w = x === 170 ? 130 : 150;
      D.rect(g, '#21172e', x, 186, w, 9);
      for (let i = 0; i < w; i += 10) {
        D.rect(g, i % 20 ? '#8f3442' : '#f5cb91', x + i, 186, 10, 6);
        D.rect(g, '#29183155', x + i, 190, 10, 3);
      }
      const shutter = g.createLinearGradient(x, 195, x, 228);
      shutter.addColorStop(0, '#160f23c9'); shutter.addColorStop(0.45, '#160f231a'); shutter.addColorStop(1, '#160f2388');
      D.rect(g, shutter, x, 195, w, 33);
    }
    // contenedor verde
    D.rect(g, '#2f6a3a', 300, 206, 26, 22); D.rect(g, '#244f2c', 298, 204, 30, 4);
    D.lamp(g, 160, 228, 70); D.lamp(g, 470, 228, 70);
    D.rect(g, '#555', 0, 226, GAME.W, 3);      // bordillo
    D.panot(g, 229);
    D.floorLines(g, 229);
    for (const x of [171, 479]) {
      S2.glow(g, x, 163, 38, '#ffb248', 0.62);
      D.rect(g, '#fffaca', x - 3, 162, 6, 1.5);
    }
    D.rect(g, '#28193440', 0, 229, GAME.W, 41);
  },

  terraza(g) {
    const r = seeded(21);
    D.sky(g, '#5aa8e8', '#9ad0f5', '#e8f4ff', 120);
    D.eixampleFacade(g, -10, 0, 500, 140, '#e6d2b0', '#6a3a1a', r);
    // fachada del bar
    D.rect(g, '#2a1a10', 40, 120, 400, 108);
    D.rect(g, '#8a1a1a', 40, 120, 400, 18);
    D.text(g, 'BAR RESTAURANTE', 240, 129, 13, '#ffe08a', { stroke: '#3a0000', lw: 2 });
    // toldo a rayas
    for (let i = 0; i < 20; i++) D.rect(g, i % 2 ? '#e8e8e8' : '#c41e2a', 40 + i * 20, 138, 20, 12);
    for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#e8e8e8' : '#c41e2a'; g.beginPath(); g.arc(50 + i * 20, 150, 10, 0, Math.PI); g.fill(); }
    // ventana con la barra
    D.rect(g, '#f0d8a0', 70, 166, 200, 58);
    D.rect(g, '#6a4020', 70, 200, 200, 24);          // barra
    D.rect(g, '#9a6a3a', 70, 198, 200, 3);
    for (let i = 0; i < 9; i++) D.rect(g, ['#2a6a2a', '#8a3a1a', '#d0b040'][i % 3], 90 + i * 18, 174, 5, 14); // botellas
    D.rect(g, '#555', 225, 186, 20, 12); D.rect(g, '#888', 228, 182, 14, 4); // cafetera
    D.rect(g, '#3a2414', 66, 162, 208, 4); D.rect(g, '#3a2414', 66, 222, 208, 4);
    // puerta
    D.rect(g, '#4a2a18', 300, 160, 46, 68); D.rect(g, '#f0d8a0', 306, 166, 34, 30);
    // pizarra
    D.rect(g, '#1a1a1a', 370, 172, 50, 44); D.rect(g, '#6a4a2a', 368, 170, 54, 3);
    D.text(g, 'MENÚ', 395, 182, 9, '#fff', { weight: 'bold', font: 'Arial' });
    D.text(g, 'DEL DÍA', 395, 192, 7, '#fff', { font: 'Arial' });
    D.text(g, '12,50€', 395, 205, 10, '#ffd000', { font: 'Arial' });
    // mesas de terraza
    for (const x of [20, 120, 360, 455]) {
      D.rect(g, '#c0c0c8', x - 12, 210, 24, 2); D.rect(g, '#888', x - 1, 212, 2, 16);
      D.rect(g, '#888', x - 6, 227, 12, 1.5);
      for (const s of [-1, 1]) { D.rect(g, '#a0a0aa', x + s * 18 - 4, 214, 8, 1.5); D.rect(g, '#888', x + s * 18 - 4, 214, 1, 14); D.rect(g, '#888', x + s * 18 + 3, 214, 1, 14); D.rect(g, '#888', x + s * 18 + (s > 0 ? 3 : -4), 202, 1, 12); }
      D.rect(g, '#d8a040', x - 3, 205, 3, 5); D.rect(g, '#fff', x + 2, 206, 3, 4);
    }
    D.panot(g, 229); D.floorLines(g, 229);
  },

  parque(g) {
    const r = seeded(31);
    D.sky(g, '#ff9a5a', '#ffc27a', '#ffe0a8', 150);
    for (let x = -10; x < GAME.W; ) { const w = 30 + r() * 40, h = 40 + r() * 50; D.rect(g, '#c8a0a0', x, 170 - h, w, h + 30); for (let wy = 175 - h; wy < 190; wy += 8) for (let wx = x + 4; wx < x + w - 4; wx += 7) D.rect(g, '#7a5a6a', wx, wy, 3, 4); x += w + 3; }
    D.rect(g, '#5a8a3a', 0, 170, GAME.W, 60);
    for (let i = 0; i < 6; i++) D.tree(g, 20 + i * 90 + r() * 20, 200, 1.4 + r() * 0.3, '#3a7a2a');
    // vallas
    for (let x = 0; x < GAME.W; x += 8) D.rect(g, '#2a3a2a', x, 210, 1.2, 16);
    D.rect(g, '#2a3a2a', 0, 212, GAME.W, 1.2); D.rect(g, '#2a3a2a', 0, 220, GAME.W, 1.2);
    // bancos con los colegas
    D.bench(g, 60, 228, 50); D.bench(g, 370, 228, 50);
    D.person(g, 72, 228, '#2a2a3a', '#3a5a8a', '#d8a888', true);
    D.person(g, 92, 228, '#8a2a2a', '#2a2a2a', '#a07050', true);
    D.person(g, 386, 228, '#2a6a3a', '#2a2a2a', '#e8b898', true, '#c08030');
    D.person(g, 408, 228, '#d0d0d0', '#3a3a5a', '#c08860', true);
    D.person(g, 430, 228, '#3a3a3a', '#5a4a3a', '#d8a888', false);
    D.lamp(g, 240, 228, 80);
    // suelo de arena (sorra)
    D.rect(g, '#c8a878', 0, 228, GAME.W, 42);
    for (let i = 0; i < 400; i++) D.rect(g, r() < 0.5 ? '#b89868' : '#d8b888', r() * GAME.W, 228 + r() * 42, 1, 1);
    D.floorLines(g, 228);
  },

  piramides(g) {
    const r = seeded(41);
    D.sky(g, '#3a8ad8', '#7ab8ea', '#cfe6f8', 160);
    // bloques de pisos de la calle Industria
    for (let x = -10; x < GAME.W; ) {
      const w = 50 + r() * 40, h = 70 + r() * 60;
      const c = ['#d8c8b0', '#c8b8a8', '#e0d4c0', '#b8a898'][Math.floor(r() * 4)];
      D.rect(g, c, x, 175 - h, w, h);
      for (let wy = 180 - h; wy < 170; wy += 10) for (let wx = x + 5; wx < x + w - 6; wx += 9) { D.rect(g, '#5a6a7a', wx, wy, 5, 6); D.rect(g, '#333', wx - 1, wy + 6, 7, 1); }
      x += w + 2;
    }
    D.rect(g, '#6a9a4a', 0, 172, GAME.W, 56);
    // pirámides escalonadas de hormigón
    for (const [cx, base, steps] of [[110, 130, 6], [330, 100, 5], [450, 70, 4]]) {
      for (let i = 0; i < steps; i++) {
        const w = base - i * (base / steps), h = 9;
        D.rect(g, shade('#b8b0a4', -i * 0.03), cx - w / 2, 226 - (i + 1) * h, w, h);
        D.rect(g, '#8a8478', cx - w / 2, 226 - (i + 1) * h, w, 1);
      }
    }
    D.palm(g, 220, 226, 80); D.palm(g, 30, 226, 70);
    D.tree(g, 400, 226, 1.1, '#3a7a2a');
    D.rect(g, '#a8a49c', 0, 228, GAME.W, 42);
    for (let x = 0; x < GAME.W; x += 30) D.rect(g, '#98948c', x, 228, 0.8, 42);
    D.floorLines(g, 228);
  },

  papa(g) {
    const r = seeded(51);
    D.sky(g, '#05040f', '#10082a', '#1a0c3a', 80);
    D.bricks(g, 0, 20, GAME.W, 210, '#3a2026');
    // ventanas altas
    for (let x = 20; x < GAME.W; x += 70) { D.rect(g, '#120a14', x, 40, 30, 40); D.rect(g, r() < 0.5 ? '#ff3d7f33' : '#3df2ff22', x + 2, 42, 26, 36); }
    // entrada del pub
    D.rect(g, '#0a0608', 170, 130, 140, 98);
    D.rect(g, '#2a1418', 165, 125, 150, 6);
    D.rect(g, '#1a0c10', 205, 150, 70, 78);       // puerta
    D.rect(g, '#c8a040', 262, 188, 3, 10);        // pomo
    // cuerda y postes vip
    for (const x of [140, 340]) { D.rect(g, '#d0c080', x - 1.5, 206, 3, 22); g.fillStyle = '#e8d890'; g.beginPath(); g.arc(x, 205, 3, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = '#a0141e'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, 208); g.quadraticCurveTo(155, 218, 170, 208); g.stroke();
    g.beginPath(); g.moveTo(310, 208); g.quadraticCurveTo(325, 218, 340, 208); g.stroke();
    // carteles
    D.rect(g, '#ff3d7f', 40, 130, 40, 56); D.text(g, 'DJ', 60, 150, 14, '#fff'); D.text(g, 'SÁBADO', 60, 170, 8, '#fff');
    D.rect(g, '#3df2ff', 400, 128, 42, 58); D.text(g, '2x1', 421, 150, 14, '#000'); D.text(g, 'CHUPITOS', 421, 170, 7, '#000');
    // acera mojada
    D.asphalt(g, 228, '#1e1a24');
    D.floorLines(g, 228);
  },

  topxic(g) {
    D.sky(g, '#020805', '#06140c', '#0a2014', 80);
    D.bricks(g, 0, 15, GAME.W, 215, '#24302a');
    for (let x = 0; x < GAME.W; x += 16) { D.rect(g, x % 32 ? '#111' : '#e8c000', x, 120, 16, 6); }
    D.rect(g, '#050a07', 175, 140, 130, 88); D.rect(g, '#0e1a12', 200, 158, 80, 70);
    for (const x of [60, 90, 390, 420]) {
      D.rect(g, '#2a4a20', x - 10, 200, 20, 28); D.rect(g, '#3a6a2a', x - 10, 204, 20, 2); D.rect(g, '#3a6a2a', x - 10, 220, 20, 2);
      g.fillStyle = '#7aff4a'; g.beginPath(); g.ellipse(x, 200, 10, 2.5, 0, 0, Math.PI * 2); g.fill();
    }
    D.asphalt(g, 228, '#1a221c'); D.floorLines(g, 228);
  },

  bolsa(g) {
    const r = seeded(71);
    D.sky(g, '#0a1030', '#1a2a5a', '#3a4a7a', 90);
    // rascacielos de fondo
    for (let x = -5; x < GAME.W; ) { const w = 22 + r() * 30, h = 80 + r() * 90; D.rect(g, '#141a30', x, 120 - h + 60, w, h); for (let wy = 185 - h; wy < 175; wy += 6) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (r() < 0.4) D.rect(g, '#ffd88a88', wx, wy, 2, 3); x += w + 1; }
    // edificio de ladrillo con escalera de incendios
    D.bricks(g, 0, 90, GAME.W, 140, '#7a3a2a');
    for (let x = 30; x < GAME.W; x += 80) {
      D.rect(g, '#1a1a1a', x, 100, 50, 1.5); D.rect(g, '#1a1a1a', x, 130, 50, 1.5);
      for (let i = x; i < x + 50; i += 4) { D.rect(g, '#1a1a1a', i, 100, 0.6, 8); D.rect(g, '#1a1a1a', i, 130, 0.6, 8); }
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 5, 108); g.lineTo(x + 40, 130); g.stroke();
    }
    // fachada del bar
    D.rect(g, '#101010', 120, 150, 240, 78);
    D.rect(g, '#1a3a1a', 120, 140, 240, 16);
    D.text(g, 'LA BOLSA', 240, 148, 14, '#ffd000', { glow: '#ffaa00', blur: 6 });
    D.rect(g, '#ffd88a', 140, 166, 80, 40); D.rect(g, '#ffd88a', 260, 166, 80, 40);
    D.rect(g, '#2a1a10', 222, 162, 36, 66);
    // taxi amarillo
    D.rect(g, '#f0c000', 380, 206, 70, 16); D.rect(g, '#f0c000', 394, 196, 40, 12); D.rect(g, '#9ad0f0', 398, 198, 15, 8); D.rect(g, '#9ad0f0', 416, 198, 15, 8);
    D.rect(g, '#111', 380, 214, 70, 1.5); g.fillStyle = '#111'; g.beginPath(); g.arc(395, 222, 6, 0, Math.PI * 2); g.arc(435, 222, 6, 0, Math.PI * 2); g.fill();
    D.text(g, 'TAXI', 414, 193, 6, '#111');
    D.rect(g, '#2a6a3a', 30, 200, 6, 28); D.rect(g, '#2a6a3a', 26, 196, 14, 6); // boca de incendios
    D.asphalt(g, 228, '#2a2a30'); D.floorLines(g, 228);
  },

  sagrada(g) {
    D.sky(g, '#6ab0f0', '#a0d0f8', '#e0f0ff', 170);
    // basílica (silueta)
    const tc = '#c8b490';
    for (const [x, h, w] of [[170, 150, 16], [192, 175, 18], [216, 205, 22], [244, 180, 18], [268, 160, 16], [300, 120, 14], [140, 120, 14]]) {
      g.fillStyle = tc; g.beginPath(); g.moveTo(x - w / 2, 190); g.lineTo(x - w / 2 + 2, 190 - h + 30); g.quadraticCurveTo(x, 190 - h - 10, x + w / 2 - 2, 190 - h + 30); g.lineTo(x + w / 2, 190); g.fill();
      for (let y = 190 - h + 40; y < 185; y += 9) D.rect(g, '#a8946e', x - 2, y, 4, 4);
      D.rect(g, '#e8d060', x - 2, 190 - h - 6, 4, 4);
    }
    D.rect(g, tc, 130, 150, 190, 45);
    for (let x = 140; x < 320; x += 18) D.rect(g, '#9a8662', x, 160, 8, 30);
    // grúas
    g.strokeStyle = '#e0a020'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(350, 190); g.lineTo(350, 40); g.lineTo(420, 40); g.moveTo(350, 40); g.lineTo(300, 40); g.stroke();
    // estanque y parque
    D.rect(g, '#5a9a4a', 0, 190, GAME.W, 40);
    D.rect(g, '#3a7ab8', 20, 196, 120, 12); D.rect(g, '#6aaae8', 30, 199, 60, 2);
    for (const x of [10, 160, 330, 420, 470]) D.tree(g, x, 222, 1.1, '#3a7a2a');
    D.rect(g, '#c8a878', 0, 228, GAME.W, 42); D.floorLines(g, 228);
  },

  cine(g) {
    D.sky(g, '#05060f', '#0e1430', '#1a2050', 90);
    D.rect(g, '#2a2a34', 0, 30, GAME.W, 200);
    for (let x = 0; x < GAME.W; x += 40) D.rect(g, '#242430', x, 30, 2, 200);
    // marquesina
    D.rect(g, '#14141c', 40, 70, 400, 46);
    D.bulbs(g, 42, 72, 396, 42);
    D.neon(g, 'CINES DIAGONAL', 240, 93, 22, '#ff3d7f');
    // carteles de películas
    const posters = [['MATHERHAPERS', '#c41e2a'], ['EL MIRA', '#1a1a1a'], ['XOSKI 2', '#7a0010'], ['GEMELOS', '#1e3a9a']];
    posters.forEach(([t, c], i) => {
      const x = 60 + i * 100;
      D.rect(g, '#d0b060', x - 2, 130, 44, 64); D.rect(g, c, x, 132, 40, 60);
      D.text(g, t, x + 20, 180, t.length > 8 ? 5 : 7, '#fff');
      g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(x + 20, 155, 10, 0, Math.PI * 2); g.fill();
    });
    D.rect(g, '#0a0a10', 200, 200, 80, 28);
    D.panot(g, 229); D.floorLines(g, 229);
  },

  espanyol(g) {
    D.sky(g, '#0a1440', '#1a2a6a', '#2a3a7a', 60);
    // Anillos de graderío con pasillos, barandillas y público distante.
    const r = seeded(81);
    S2.vg(g, 0, 34, 480, 128, [[0,'#080e28'],[1,'#32466a']]);
    for (let row = 0; row < 17; row++) {
      const y = 41 + row * 7.3;
      D.rect(g, '#091026', 0, y, 480, 3);
      for (let x = 1; x < 480; x += 4.5) {
        if ((x + row * 0.35) % 98 < 10) { D.rect(g, '#77869e', x, y, 4.5, 1.1); continue; }
        const py = y - r() * 2;
        D.rect(g, ['#2164bb','#d8e6ff','#233051','#307fd1','#fff'][Math.floor(r()*5)], x, py, 3.8, 4);
        D.rect(g, r() < 0.45 ? '#563829' : '#dcaa85', x + 0.8, py - 2, 2, 2);
      }
      if (row % 6 === 5) D.rect(g, '#26304c', 0, y, 480, 4);
    }
    S2.vg(g, 0, 34, 480, 128, [[0,'#020720ad'],[0.5,'#102b6266'],[1,'#04143944']]);
    D.rect(g, '#1a1a1a', 0, 162, GAME.W, 14);
    D.text(g, 'FORÇA PERICOS', 240, 169, 10, '#fff');
    // focos
    for (const x of [49, 431]) {
      D.rect(g, '#202d47', x - 2, 18, 4, 43);
      for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) D.rect(g, '#e4faff', x + i * 4, 21 + j * 4, 3, 3);
      S2.glow(g, x, 26, 91, '#96cdff', 0.82);
      S2.poly(g, [[x-16,26],[x+16,26],[x+85,205],[x-85,205]], '#a7ccff19');
    }
    // Césped en perspectiva.
    D.rect(g, '#398141', 0, 176, 480, 94);
    for (let i = -6; i < 6; i += 2) S2.poly(g, [[240+i*40,176],[240+(i+1)*40,176],[240+(i+1)*74,270],[240+i*74,270]], '#286a39');
    S2.grain(g, 0, 176, 480, 94, 7500, r, ['#c7da5655','#062c2780'], 0.8);
    g.strokeStyle = '#e0edccbb'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(240,213,74,16,0,0,Math.PI*2); g.stroke();
    D.rect(g, '#ffffffaa', 239,176,2,94);
    D.floorLines(g, 228);
  },
};

// Iluminación y materiales estáticos. Solo se calculan al crear el fondo.
function stageDepth(g, id) {
  const look = FX.look(id), r = seeded(820 + id.charCodeAt(0) * 31 + id.length);
  g.save();
  if (look.refl >= 0.15) {
    // Reflejar la fachada real a franjas, como en adoquines húmedos.
    const res = GAME.RES;
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 42; i++) {
      g.globalAlpha = 0.12 + r() * 0.25;
      g.drawImage(g.canvas, 0, (223 - i * 3.6) * res, 480 * res, 3 * res, -3 + r() * 6, 228 + i, 480, 1);
    }
    g.restore();
    for (let i = 0; i < 100; i++) {
      const x = r() * 480, y = 228 + r() * 42;
      g.fillStyle = '#0c092745'; g.beginPath(); g.ellipse(x,y,3 + r()*13,0.3 + r(),0,0,7); g.fill();
      D.rect(g,'#b1ceff33',x-4,y+1,9,0.45);
    }
  } else {
    const beach = id === 'barceloneta';
    const sun = beach ? 390 : id === 'parque' ? 314 : 90;
    S2.glow(g, sun, 43, 149, look.rim, 0.28);
    if (beach || id === 'parque' || id === 'piramides') {
      S2.glow(g, sun, 52, 48, '#fff6b8', 0.62);
      g.fillStyle = '#fff8d5'; g.beginPath(); g.arc(sun,52,10,0,7); g.fill();
    }
    if (beach) {
      for (let i = 0; i < 680; i++) {
        const k = r(), x = 300 + (r() - 0.5) * (28 + k * 94);
        D.rect(g, rgba('#fff4cb', r() * 0.66), x, 151 + 54 * k, 1 + r() * 5, 0.55);
      }
    } else if (['parque','piramides','ciutadella','sanjuan','ramblas','gracia','sagrada','montjuic'].includes(id)) {
      // Sombra moteada bajo las copas.
      for (let i = 0; i < 550; i++) {
        const x = r() * 480;
        if (Math.sin(x * 0.056) + r() < 0.2) continue;
        g.fillStyle = '#0c25311d'; g.beginPath(); g.ellipse(x, 227 + r() * 43, 1 + r()*8, 0.4 + r()*1.8, -0.15, 0, 7); g.fill();
      }
    }
  }
  S2.hg(g,0,0,480,270,[[0,'#090d2559'],[0.28,'#090d2500'],[0.72,'#090d2500'],[1,'#090d2559']]);
  S2.grain(g,0,0,480,228,5000,r,['#17112f13','#fff4d516'],0.62);
  g.restore();
}

function buildStageCanvas(id) {
  const c = document.createElement('canvas');
  c.width = GAME.W * GAME.RES; c.height = GAME.H * GAME.RES;
  const g = c.getContext('2d');
  g.scale(GAME.RES, GAME.RES);
  (STAGE_DRAW[id] || STAGE_DRAW.calle)(g);
  stageDepth(g, id);
  // Textura e iluminación del suelo precalculadas al cargar cada mundo.
  const L = FX.look(id), wet = L.refl >= 0.15, rnd = seeded(813);
  const floor = g.createLinearGradient(0, 225, 0, 270);
  floor.addColorStop(0, '#130a2600'); floor.addColorStop(0.13, '#130a2655');
  floor.addColorStop(0.42, rgba(L.rim, 0.14)); floor.addColorStop(1, '#0f0b2b66');
  D.rect(g, floor, 0, 225, 480, 45);
  S2.grain(g, 0, 229, 480, 41, 950, rnd, ['#13082335', '#ffedca38'], 0.7);
  if (wet) {
    for (let i = 0; i < 6; i++) {
      const x = 28 + i * 86, col = i % 2 ? L.rim : L.rim2 || L.rim;
      for (let j = 0; j < 46; j++) {
        const y = rnd() * 40, dx = (rnd() - 0.5) * (y + 22);
        D.rect(g, rgba(col, rnd() * 0.28), x + dx, 229 + y, 1 + rnd() * 11, 0.6);
      }
    }
  }
  return c;
}

function stageCanvas(id) {
  if (!STAGE_DRAW[id]) id = 'calle';
  if (!STAGE_CACHE[id]) {
    // los fondos detallados pesan: se guardan solo los últimos 3 para no llenar la memoria del móvil
    const keys = Object.keys(STAGE_CACHE);
    if (keys.length >= 3) delete STAGE_CACHE[keys[0]];
    STAGE_CACHE[id] = buildStageCanvas(id);
  }
  return STAGE_CACHE[id];
}

// Detalles animados encima del fondo
function drawStage(ctx, id, clock, hype) {
  ctx.drawImage(stageCanvas(id), 0, 0, GAME.W, GAME.H);
  const t = clock;
  switch (id) {
    case 'calle': {
      for (const x of [172, 482]) { ctx.fillStyle = `rgba(255,220,140,${0.18 + Math.sin(t * 0.07) * 0.03})`; ctx.beginPath(); ctx.moveTo(x - 4, 163); ctx.lineTo(x - 30, 228); ctx.lineTo(x + 22, 228); ctx.fill(); }
      break;
    }
    case 'terraza': {
      // el dueño del bar detrás de la barra, secando vasos
      const x = 160, y = 200;
      ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x - 6, y - 22, 12, 22);
      ctx.fillStyle = '#2a2a2a'; ctx.fillRect(x - 6, y - 22, 12, 3);
      ctx.fillStyle = '#e8c09a'; ctx.beginPath(); ctx.arc(x, y - 28, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y - 30, 6, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(x - 3, y - 29, 1.5, 1.2); ctx.fillRect(x + 1.5, y - 29, 1.5, 1.2);
      const arm = Math.sin(t * 0.15) * 4;
      ctx.fillStyle = '#e8c09a'; ctx.fillRect(x + 6, y - 16 + arm, 6, 3);
      ctx.fillStyle = '#fff'; ctx.fillRect(x + 10, y - 19 + arm, 4, 6);
      if (hype > 0) { ctx.fillStyle = '#fff'; ctx.font = 'bold 6px Arial'; ctx.textAlign = 'center'; ctx.fillText('¡Uuuh!', x, y - 40); }
      break;
    }
    case 'parque': {
      for (const [x, y] of [[96, 190], [390, 190], [412, 190]]) {
        for (let i = 0; i < 3; i++) {
          const k = ((t * 0.5 + i * 20 + x) % 60) / 60;
          ctx.fillStyle = `rgba(230,230,230,${0.5 * (1 - k)})`;
          ctx.beginPath(); ctx.arc(x + Math.sin(k * 6 + i) * 3, y - k * 30, 2 + k * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'papa': {
      const on = !(t % 180 > 170 || (t % 180 > 160 && t % 4 < 2));
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.25;
      D.neon(ctx, 'NO SE LO DIGAS', 240, 104, 16, '#ff3d7f');
      D.neon(ctx, 'A PAPÁ', 240, 122, 18, '#3df2ff');
      ctx.restore();
      ctx.fillStyle = `rgba(255,61,127,${on ? 0.12 : 0.04})`; ctx.fillRect(150, 228, 180, 42);
      break;
    }
    case 'topxic': {
      const on = t % 120 < 112;
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.3;
      D.neon(ctx, 'TOPXIC', 240, 95, 34, '#7aff4a');
      ctx.restore();
      for (let i = 0; i < 4; i++) { const k = ((t + i * 15) % 60) / 60; ctx.fillStyle = `rgba(122,255,74,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(75 + (i % 2) * 30 + (i > 1 ? 330 : 0), 198 - k * 20, 2 + k * 3, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'bolsa': {
      // panel de cotizaciones
      ctx.fillStyle = '#000'; ctx.fillRect(0, 70, GAME.W, 14);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 70, GAME.W, 14); ctx.clip();
      ctx.font = 'bold 9px monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const items = ['DOW JONES ▲ 2,31%', 'MTHRS ▲ 9,99%', 'MIRA ▼ 1,20%', 'MURGIA ▲ 4,44%', 'BIRRA ▲ 0,50%', 'XOSKI ▲ 66,6%'];
      let x = GAME.W - (t * 0.8) % 900;
      for (let rep = 0; rep < 2; rep++) for (const it of items) { ctx.fillStyle = it.includes('▼') ? '#ff4040' : '#40ff60'; ctx.fillText(it, x, 77.5); x += ctx.measureText(it).width + 24; }
      ctx.restore();
      break;
    }
    case 'cine': {
      if (Math.floor(t / 10) % 2) for (let i = 0; i < 80; i += 2) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(42 + i * 5, 72, 1.6, 1.6); }
      break;
    }
    case 'espanyol': {
      if (hype > 0) for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#1e5ac8'; ctx.fillRect((i * 37 + t * 2) % GAME.W, 60 + ((i * 53 + t) % 90), 2, 2); }
      break;
    }
  }
  if (typeof STAGE_ANIM !== 'undefined' && STAGE_ANIM[id]) STAGE_ANIM[id](ctx, t, hype);
  drawStageLife(ctx, id, t, hype);
}

// ---------- Vida en el escenario: público, transeúntes y pájaros ----------
const STAGE_LIFE = {
  calle:     { crowd: [[22, '#c0392b', '#2c3e50'], [38, '#f1c40f', '#34495e'], [444, '#16a085', '#222'], [460, '#8e44ad', '#2c3e50']], walkers: 2, walkY: 231, birds: 0 },
  terraza:   { crowd: [[448, '#e67e22', '#2c3e50'], [464, '#ecf0f1', '#555']], walkers: 1, walkY: 212, birds: 0 },
  parque:    { crowd: [[24, '#27ae60', '#333'], [456, '#2980b9', '#222']], walkers: 1, walkY: 206, birds: 3 },
  piramides: { crowd: [[20, '#d35400', '#2c3e50'], [36, '#7f8c8d', '#222'], [448, '#c0392b', '#333'], [464, '#f39c12', '#2c3e50']], walkers: 2, walkY: 206, birds: 4 },
  papa:      { crowd: [[24, '#ff3d7f', '#111'], [40, '#3df2ff', '#222'], [442, '#9b59b6', '#111'], [458, '#ffffff', '#333']], walkers: 0, birds: 0 },
  topxic:    { crowd: [[22, '#7aff4a', '#111'], [446, '#555', '#111'], [462, '#e74c3c', '#222']], walkers: 0, birds: 0 },
  bolsa:     { crowd: [[24, '#2c3e50', '#111'], [40, '#bdc3c7', '#2c3e50'], [450, '#34495e', '#111']], walkers: 2, walkY: 212, birds: 0 },
  sagrada:   { crowd: [[22, '#e74c3c', '#2c3e50'], [38, '#3498db', '#eee'], [444, '#f1c40f', '#333'], [460, '#1abc9c', '#2c3e50']], walkers: 2, walkY: 206, birds: 5 },
  cine:      { crowd: [[24, '#c0392b', '#111'], [452, '#f5d76e', '#222']], walkers: 1, walkY: 212, birds: 0 },
  espanyol:  { crowd: [[20, '#1e5ac8', '#fff'], [34, '#ffffff', '#1e5ac8'], [48, '#1e5ac8', '#fff'], [432, '#ffffff', '#1e5ac8'], [446, '#1e5ac8', '#fff'], [460, '#ffffff', '#1e5ac8']], walkers: 0, birds: 2 },
};

// Cada espectador se orienta hacia el foco de la jugada.
function drawBystander(ctx, x, y, top, pants, t, mood, seed, scale, tx, ty) {
  const cheer = mood === 'cheer', boo = mood === 'boo';
  const beat = t * (0.25 + seed % 3 * 0.02) + seed;
  const bob = cheer ? Math.max(0, Math.sin(beat)) * 5 : 0;
  const skin = ['#e8c09a', '#c99470', '#a07050', '#f0d0b0'][seed % 4];
  const hair = ['#2a1a10', '#151526', '#8a5a2a', '#c08030'][(seed >> 1) % 4];
  const dir = tx >= x ? 1 : -1;
  const tilt = Math.atan2(ty - y + 34, Math.abs(tx - x) + 32) * 0.55;
  const stroke = (col, w, ax, ay, bx, by, cx = bx, cy = by) => {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
  };
  const oval = (col, ox, oy, rx, ry) => {
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  };
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir * scale, scale); ctx.lineCap = ctx.lineJoin = 'round';
  oval('#100a2166', 2, 0, 10, 1.8);
  ctx.translate(0, -bob);
  for (const side of [-1, 1]) {
    stroke(pants, 4.1, side * 2, -15, side * 3, -8, side * 4, -2);
    stroke('#171524', 2.8, side * 4, -1, side * 4 + 2, -1);
  }
  ctx.rotate(boo ? 0.09 : 0.035 * Math.sin(t * 0.06 + seed));
  stroke(top, 11, 0, -16, 0, -24);
  stroke('#130c324d', 3.2, -3.4, -24, -3.4, -14);
  stroke('#ffffff85', 1, -3, -20, 4, -20);
  stroke(skin, 3.4, 0, -26, 0.3, -30);
  ctx.save();
  ctx.translate(0.6 + (boo ? Math.sin(beat) * 1.6 : 0), -32);
  ctx.rotate(tilt + (cheer ? -0.15 : 0));
  if (seed % 3 === 1) oval(hair, -2, 0, 5, 8);
  oval(skin, 0, 0, 5, 6);
  oval('#40243940', -2, 0, 3, 5);
  oval(hair, -0.6, -4.5, 5.3, 3.1);
  oval(hair, -4, -1.6, 1.6, 3.6);
  oval(skin, -3.7, 0.8, 1.1, 1.5);
  if (seed % 3 === 0) stroke(top, 2, -5, -4, 7, -4);
  const look = Math.min(1, Math.abs(tx - x) / 120);
  for (const i of [-1, 1]) {
    const ex = 1.45 * look + i * 1.85;
    oval('#221727', ex, -0.5, 0.65, 0.92);
    if (boo) stroke(hair, 0.7, ex, -1.8, ex + i, -2.5);
  }
  if (boo || cheer) oval('#46192c', 1.4, 3, boo ? 1 : 1.9, 1.35);
  else stroke('#71372c', 0.65, 0.5, 3, 2.6, 2.7);
  ctx.restore();
  for (const side of [-1, 1]) {
    let ex = side * 6, ey = -19, hx = side * 5 + 2, hy = -14;
    if (cheer && seed % 2) {
      ex = side * 8; ey = -29; hx = side * (9 + Math.cos(beat) * 2); hy = -36;
    } else if (cheer) {
      ex = side * 7; hx = 1 + side * (1.3 + Math.abs(Math.sin(beat)) * 4); hy = -24;
    } else if (boo) {
      ex = side * 8; ey = -23; hx = side * 10; hy = -23 + Math.sin(beat) * 2;
    }
    stroke(top, 3.8, side * 4, -24, ex, ey);
    stroke(skin, 2.7, ex, ey, hx, hy);
    oval(skin, hx, hy, 1.8, 1.8);
    if (boo) stroke(skin, 1.6, hx - side, hy, hx - side, hy + 3.4);
  }
  ctx.restore();
}

function drawStageLife(ctx, id, t, hype) {
  const L = STAGE_LIFE[id];
  if (!L) return;
  // transeúntes al fondo (más pequeños)
  for (let i = 0; i < L.walkers; i++) {
    const dir = i % 2 ? -1 : 1, speed = 0.35 + i * 0.12, span = GAME.W + 60;
    const x = dir > 0 ? ((t * speed + i * 210) % span) - 30 : GAME.W + 30 - ((t * speed + i * 210) % span);
    const step = Math.sin(t * 0.2 + i) * 2;
    ctx.save(); ctx.globalAlpha = 0.85; ctx.translate(x, L.walkY); ctx.scale(dir * 0.7, 0.7);
    ctx.fillStyle = ['#34495e', '#7f8c8d', '#2c3e50'][i % 3];
    ctx.fillRect(-3 + step, -12, 3, 12); ctx.fillRect(0 - step, -12, 3, 12);
    ctx.fillStyle = ['#c0392b', '#2980b9', '#d35400'][i % 3]; ctx.fillRect(-5, -26, 10, 15);
    ctx.fillStyle = '#d8a888'; ctx.beginPath(); ctx.arc(0, -31, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#21172a'; ctx.beginPath(); ctx.arc(0, -32, 5, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(2, -31, 1.2, 1.5);
    ctx.fillStyle = '#130a265e'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 2, 0, 0, Math.PI * 2); ctx.fill();
    if (i % 2 === 0) { ctx.fillStyle = '#111'; ctx.fillRect(3, -24, 2, 7); }   // mirando el móvil
    ctx.restore();
  }
  // pájaros
  for (let i = 0; i < L.birds; i++) {
    const x = ((t * (0.6 + i * 0.15) + i * 130) % (GAME.W + 80)) - 40;
    const y = 40 + i * 13 + Math.sin(t * 0.04 + i) * 6;
    const flap = Math.sin(t * 0.4 + i * 2) * 3;
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 4, y - flap); ctx.lineTo(x, y); ctx.lineTo(x + 4, y - flap); ctx.stroke();
  }
  const crowd = Game.running && Game.audience;
  const mood = crowd && crowd.until > t ? crowd.mood : 'watch';
  const focus = crowd && ((mood !== 'watch' && crowd.focus) ||
    [Game.p1, Game.p2].find(f => f.state === 'attack' || f.state === 'super' || f.air));
  const tx = focus ? focus.x : crowd ? (Game.p1.x + Game.p2.x) / 2 : 240;
  const ty = focus ? focus.y - 56 : 188;
  // La segunda fila queda visible incluso con el zoom de móvil.
  if (FX.q > 0) for (let i = 0; i < 6; i++) {
    const [, top, pants] = L.crowd[i % L.crowd.length];
    drawBystander(ctx, i < 3 ? 53 + i * 16 : 427 - (i - 3) * 16, 226, top, pants, t, mood, 21 + i, 0.96, tx, ty);
  }
  L.crowd.forEach(([x, top, pants], i) => drawBystander(ctx, x, GAME.GROUND - 5, top, pants, t, mood, i * 7 + 3, 1.1, tx, ty));
  if (mood !== 'watch' && Game.phase === 'fight' && !Game.cine) {
    const x = tx < 240 ? 399 : 81;
    const label = mood === 'boo' ? '¡BUUU!' : Game.sup ? '¡BRUTAL!' : '¡VAMOS!';
    outlinedText(ctx, label, x, 167 + Math.sin(t * 0.15) * 2, 9, mood === 'boo' ? '#ffa296' : '#ffeb78', '#1d122b', 'center', 2.6);
  }
}

// Miniatura para el selector
function drawStageThumb(canvas, id) {
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  if (STAGE_CACHE[id]) { g.drawImage(STAGE_CACHE[id], 0, 0, canvas.width, canvas.height); return; }
  // se dibuja directamente a tamaño de miniatura: no gasta memoria de fondos completos
  g.save(); g.scale(canvas.width / GAME.W, canvas.height / GAME.H);
  (STAGE_DRAW[id] || STAGE_DRAW.calle)(g);
  g.restore();
}
