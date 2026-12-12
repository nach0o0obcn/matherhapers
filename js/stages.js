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
    D.rect(g, shade(base, -0.25), x, y, w, 3);           // cornisa
    for (let fy = y + 10; fy < y + h - 34; fy += 26) {
      for (let fx = x + 8; fx < x + w - 14; fx += 22) {
        D.rect(g, shade(base, -0.45), fx, fy, 12, 18);    // hueco
        const open = rnd() < 0.5;
        D.rect(g, shutter, fx + 1, fy + 1, 10, open ? 7 : 16); // persiana
        if (!open) for (let ly = fy + 3; ly < fy + 17; ly += 2) D.rect(g, shade(shutter, -0.2), fx + 1, ly, 10, 0.6);
        else { D.rect(g, rnd() < 0.5 ? '#ffd88a' : '#3a3046', fx + 1, fy + 8, 10, 9); }
        // balcón de hierro
        D.rect(g, shade(base, -0.15), fx - 3, fy + 17, 18, 2);
        g.strokeStyle = '#1a1a1a'; g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(fx - 3, fy + 11); g.lineTo(fx + 15, fy + 11); g.stroke();
        for (let bx = fx - 3; bx <= fx + 15; bx += 2.5) { g.beginPath(); g.moveTo(bx, fy + 11); g.lineTo(bx, fy + 17); g.stroke(); }
      }
    }
  },
  tree(g, x, y, s, leaf = '#2f6b2a', trunk = '#5a3d22') {
    D.rect(g, trunk, x - 2 * s, y - 26 * s, 4 * s, 26 * s);
    for (const [ox, oy, r] of [[0, -38, 16], [-11, -30, 12], [11, -30, 12], [0, -26, 12]]) {
      g.fillStyle = shade(leaf, oy > -30 ? -0.12 : 0.05);
      g.beginPath(); g.arc(x + ox * s, y + oy * s, r * s, 0, Math.PI * 2); g.fill();
    }
  },
  palm(g, x, y, h) {
    g.strokeStyle = '#7a5a34'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - h / 2, x + 2, y - h); g.stroke();
    g.strokeStyle = '#2f7a3a'; g.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.05 + i * 0.15);
      g.beginPath(); g.moveTo(x + 2, y - h); g.quadraticCurveTo(x + 2 + Math.cos(a) * 16, y - h - 10, x + 2 + Math.cos(a) * 26, y - h + 6 + Math.abs(Math.sin(a)) * 4); g.stroke();
    }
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
    // Barcelona al anochecer: arte original por capas, dibujado en una cuadrícula de píxel.
    const r = seeded(272);
    const rect = (c, x, y, w, h) => D.rect(g, c, x, y, w, h);
    const poly = (color, points) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(...points[0]);
      for (const point of points.slice(1)) g.lineTo(...point);
      g.closePath(); g.fill();
    };
    const sky = ['#191c46', '#262653', '#37305b', '#55355f', '#753b62', '#a44a66', '#c0616f', '#df827e', '#f4a187', '#ffbc87'];
    sky.forEach((c, i) => rect(c, 0, i * 19, 480, 19));
    for (let i = 0; i < 75; i++) rect(i % 5 ? '#7a6493' : '#f8cec0', (r() * 480) | 0, (r() * 110) | 0, i % 5 ? 1 : 2, 1);
    // Sol escalonado y nubes partidas, como en una placa de arcade.
    for (let j = -21; j <= 21; j += 3) {
      const w = Math.round(Math.sqrt(22 * 22 - j * j));
      rect(j < 8 ? '#ffce8f' : '#ffae79', 251 - w, 121 + j, 2 * w, j > 9 ? 2 : 3);
    }
    for (let j = 0; j < 5; j++) {
      const x = 172 + j * 18, y = 81 + (j % 3) * 13;
      rect('#f3928c', x, y, 44 - j * 3, 2);
      rect('#aa5676', x + 5, y + 3, 51 - j * 4, 2);
    }
    for (let x = 125; x < 379;) {
      const w = 12 + ((r() * 15) | 0), y = 138 + ((r() * 24) | 0);
      rect('#493050', x, y, w, 68); rect('#643d62', x, y, 2, 65);
      for (let yy = y + 6; yy < 195; yy += 7) for (let xx = x + 4; xx < x + w - 3; xx += 5) {
        if (r() > .35) rect(r() > .78 ? '#e89479' : '#744a67', xx, yy, 2, 3);
      }
      x += w + 2;
    }
    rect('#332439', 0, 204, 480, 28);
    // Dos edificios con profundidad: piedra, ventanas cálidas y barandillas.
    for (const [x, y, w, base, trim, tint] of [
      [0, 22, 151, '#815563', '#c68b77', '#2bf0d0'],
      [326, 35, 154, '#634d73', '#a67b8b', '#ffbd6b']
    ]) {
      rect('#271b35', x, y, w, 207);
      rect(base, x + 3, y + 6, w - 9, 198 - y);
      rect(trim, x + 1, y + 2, w - 4, 4);
      rect('#43304d', x + w - 9, y + 7, 7, 197 - y);
      for (let yy = y + 13; yy < 181; yy += 34) {
        rect('#473047', x + 3, yy - 3, w - 9, 2);
        for (let xx = x + 12; xx < x + w - 16; xx += 29) {
          rect(trim, xx - 2, yy - 1, 21, 21);
          rect('#231c39', xx, yy + 1, 17, 18);
          const light = r() > .37;
          rect(light ? '#d88166' : '#3f3d64', xx + 2, yy + 3, 13, 14);
          rect(light ? '#ffd48e' : '#64577d', xx + 3, yy + 3, 11, 5);
          rect('#382a48', xx + 8, yy + 2, 1, 16);
          rect('#242239', xx - 3, yy + 13, 23, 1);
          for (let k = -2; k < 21; k += 4) rect('#29253f', xx + k, yy + 14, 1, 6);
          rect('#33223e', xx - 4, yy + 20, 25, 2);
        }
      }
      rect('#372139', x + 6, 180, w - 15, 44);
      rect('#18192b', x + 18, 191, w - 42, 33);
      rect('#58405c', x + 20, 193, w - 46, 28);
      for (let yy = 195; yy < 220; yy += 4) rect('#302840', x + 20, yy, w - 46, 1);
      rect(tint, x + 13, 183, w - 30, 2);
    }
    D.text(g, 'MTHRS  /  92', 74, 202, 12, '#64efd7', { stroke: '#172d3a', lw: 3 });
    D.text(g, 'EL MIRA', 404, 202, 12, '#ffc58f', { stroke: '#352039', lw: 3 });
    // Cuerda de bombillas sobre el callejón y aleros escalonados.
    for (let x = 135; x <= 344; x += 2) {
      const y = 107 + Math.round(23 * (1 - ((x - 239) / 109) ** 2));
      rect('#36223d', x, y, 2, 1);
      if ((x - 135) % 18 === 0) {
        rect('#5c3c51', x - 1, y + 1, 5, 6);
        rect('#f1896d', x, y + 2, 3, 4); rect('#ffed9c', x + 1, y + 3, 1, 2);
      }
    }
    for (const x of [165, 312]) {
      rect('#262039', x, 157, 3, 70);
      rect('#50354e', x + 1, 159, 1, 62);
      rect('#30233f', x - 6, 153, 16, 5);
      rect('#ffd69a', x - 4, 156, 12, 2);
      poly('#ffaf671a', [[x - 4, 158], [x + 8, 158], [x + 25, 227], [x - 24, 227]]);
    }
    // Adoquines, brillos interrumpidos y línea del suelo.
    rect('#302138', 0, 223, 480, 47);
    const stones = ['#59415a', '#654862', '#6d4d63', '#513d59', '#76556a'];
    for (let y = 224, row = 0; y < 270; y += 6 + row++) {
      const h = 5 + row, w = 16 + row * 5;
      for (let x = row % 2 ? -Math.round(w / 2) : 0; x < 480; x += w) {
        rect(stones[(r() * stones.length) | 0], x, y, w - 1, h);
        rect('#9c7280', x + 1, y, w - 4, 1);
      }
    }
    for (const [x, col] of [[43, '#a76c89'], [177, '#ad7780'], [301, '#aa708a'], [401, '#a57785']]) {
      for (let k = 0; k < 8; k++) rect(col, x + ((r() * 42) | 0), 227 + k * 5, 3 + ((r() * 12) | 0), 1);
    }
    rect('#f2b28a', 0, 223, 480, 1);
    rect('#1f1b30', 0, 222, 480, 1);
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
    // gradas a rayas blanquiazules
    for (let row = 0; row < 8; row++) for (let x = 0; x < GAME.W; x += 4) D.rect(g, (Math.floor(x / 16) + row) % 2 ? '#1e5ac8' : '#f0f0f0', x, 50 + row * 14, 4, 13);
    const r = seeded(81);
    for (let i = 0; i < 500; i++) D.rect(g, ['#ffd8b0', '#222', '#1e5ac8', '#fff'][Math.floor(r() * 4)], r() * GAME.W, 52 + r() * 108, 1.5, 1.5);
    D.rect(g, '#1a1a1a', 0, 162, GAME.W, 14);
    D.text(g, 'FORÇA PERICOS', 240, 169, 10, '#fff');
    // focos
    for (const x of [20, 460]) { D.rect(g, '#555', x - 2, 10, 4, 50); D.rect(g, '#eee', x - 12, 4, 24, 10); }
    // césped
    for (let i = 0; i < 10; i++) D.rect(g, i % 2 ? '#3a9a3a' : '#2f8a2f', i * 48, 176, 48, 94);
    D.rect(g, '#fff', 0, 226, GAME.W, 1.5);
    D.floorLines(g, 228);
  },
};

function buildStageCanvas(id) {
  const c = document.createElement('canvas');
  c.width = GAME.W * GAME.RES; c.height = GAME.H * GAME.RES;
  const g = c.getContext('2d');
  g.scale(GAME.RES, GAME.RES);
  (STAGE_DRAW[id] || STAGE_DRAW.calle)(g);
  return c;
}

function stageCanvas(id) {
  if (!STAGE_DRAW[id]) id = 'calle';
  return STAGE_CACHE[id] || (STAGE_CACHE[id] = buildStageCanvas(id));
}

// Detalles animados encima del fondo
function drawStage(ctx, id, clock, hype) {
  ctx.drawImage(stageCanvas(id), 0, 0, GAME.W, GAME.H);
  const t = clock;
  switch (id) {
    case 'calle': {
      for (let i = 0; i < 14; i++) {
        const x = (19 + i * 47 + Math.floor(t * .16)) % GAME.W;
        const y = 164 + ((i * 13 + Math.floor(t * .11)) % 51);
        ctx.fillStyle = i % 4 ? '#ecd88d42' : '#ffb07791';
        ctx.fillRect(x, y, i % 4 ? 1 : 2, 1);
      }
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
  drawStageLife(ctx, id, t, hype);
}

// ---------- Vida en el escenario: público, transeúntes y pájaros ----------
const STAGE_LIFE = {
  calle:     { crowd: [[22, '#c0392b', '#2c3e50'], [38, '#f1c40f', '#34495e'], [444, '#16a085', '#222'], [460, '#8e44ad', '#2c3e50']], walkers: 2, walkY: 214, birds: 0 },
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

function drawBystander(ctx, x, y, top, pants, t, cheer, seed, scale = 1) {
  const bob = cheer ? Math.abs(Math.sin(t * 0.25 + seed)) * 4 : Math.sin(t * 0.05 + seed) * 0.6;
  const skin = ['#e8c09a', '#c99470', '#a07050', '#f0d0b0'][seed % 4];
  const hair = ['#2a1a10', '#111', '#8a5a2a', '#c08030'][(seed >> 1) % 4];
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(scale, scale);
  ctx.fillStyle = pants; ctx.fillRect(-4, -12, 3, 12); ctx.fillRect(1, -12, 3, 12);
  ctx.fillStyle = top; ctx.fillRect(-5, -26, 10, 15);
  // brazos: arriba si animan
  ctx.strokeStyle = top; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const wave = Math.sin(t * 0.3 + seed) * 3;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 5, -24);
    if (cheer) ctx.lineTo(s * 8 + (s > 0 ? wave : -wave), -36); else ctx.lineTo(s * 6, -14);
    ctx.stroke();
  }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -31, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -33, 5, Math.PI, Math.PI * 2); ctx.fill();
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
  // público en los laterales: anima cuando hay golpes fuertes
  L.crowd.forEach(([x, top, pants], i) => drawBystander(ctx, x, GAME.GROUND - 4, top, pants, t, hype > 0 || (t + i * 40) % 400 < 30, i * 7 + 3, 0.9));
}

// Miniatura para el selector
function drawStageThumb(canvas, id) {
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(stageCanvas(id), 0, 0, canvas.width, canvas.height);
}
