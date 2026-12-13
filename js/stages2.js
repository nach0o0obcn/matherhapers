// ============================================================
//  Mundos con mucho detalle (v0.8): herramientas + primeros 5 mundos
//  Todo se dibuja por código, una sola vez, y se guarda en caché.
//  Luz de sol desde la izquierda: las sombras caen hacia la derecha.
// ============================================================
'use strict';

const S2 = {
  W: 480, H: 270,

  vg(g, x, y, w, h, stops) {
    const gr = g.createLinearGradient(0, y, 0, y + h);
    for (const [o, c] of stops) gr.addColorStop(o, c);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  },
  hg(g, x, y, w, h, stops) {
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    for (const [o, c] of stops) gr.addColorStop(o, c);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  },
  glow(g, x, y, r, col, a = 0.6) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  },
  grain(g, x, y, w, h, n, r, cols, s = 0.7) {
    for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x + r() * w, y + r() * h, s, s); }
  },
  poly(g, pts, fill) {
    g.fillStyle = fill; g.beginPath();
    pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
    g.closePath(); g.fill();
  },

  // ---------- cielo, nubes y horizonte ----------
  sky(g, stops, h, sun, ncl, r, cloudCol = '#ffffff') {
    S2.vg(g, 0, 0, 480, h, stops);
    if (sun) { S2.glow(g, sun.x, sun.y, sun.r, sun.col, 0.75); S2.glow(g, sun.x, sun.y, sun.r * 0.22, '#ffffff', 0.95); }
    for (let i = 0; i < ncl; i++) {
      const cx = r() * 480, cy = 14 + r() * (h * 0.5), s = 0.6 + r() * 0.9;
      for (let k = 0; k < 8; k++) {
        const px = cx + (k - 3.5) * 8 * s + (r() - 0.5) * 6, py = cy + (r() - 0.5) * 4 * s, rr = (8 + r() * 9) * s;
        const gr = g.createRadialGradient(px, py - rr * 0.25, 0, px, py, rr);
        gr.addColorStop(0, rgba(cloudCol, 0.6)); gr.addColorStop(1, rgba(cloudCol, 0));
        g.fillStyle = gr; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
    }
  },
  skyline(g, base, col, r, hmin, hmax, win) {
    let x = -10;
    while (x < 490) {
      const w = 14 + r() * 26, h = hmin + r() * (hmax - hmin);
      S2.vg(g, x, base - h, w, h, [[0, shade(col, 0.08)], [1, col]]);
      if (win) {
        g.fillStyle = win;
        for (let wy = base - h + 4; wy < base - 4; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (r() < 0.3) { g.globalAlpha = 0.55; g.fillRect(wx, wy, 1.8, 2.6); }
        g.globalAlpha = 1;
      }
      x += w + r() * 3;
    }
  },
  haze(g, y, h, col, a) { S2.vg(g, 0, y, 480, h, [[0, rgba(col, 0)], [1, rgba(col, a)]]); },

  // ---------- ventanas, balcones y fachadas ----------
  win(g, x, y, w, h, o = {}) {
    const r = o.r || Math.random;
    g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(x - 1.3, y - 1.3, w + 2.6, h + 2.6);   // hueco
    g.fillStyle = o.frame || '#4a4038'; g.fillRect(x - 0.6, y - 0.6, w + 1.2, h + 1.2);
    const gx = x + 0.8, gy = y + 0.8, gw = w - 1.6, gh = h - 1.6, mode = o.glass || 'sky';
    if (mode === 'lit') {
      S2.vg(g, gx, gy, gw, gh, [[0, '#fff1bf'], [1, '#e7a64a']]);
      g.fillStyle = 'rgba(130,60,40,0.5)'; g.fillRect(gx, gy, gw * 0.24, gh); g.fillRect(gx + gw * 0.76, gy, gw * 0.24, gh);
      if (r() < 0.45) { g.fillStyle = 'rgba(40,20,10,0.65)'; g.beginPath(); g.arc(gx + gw / 2, gy + gh * 0.58, gw * 0.13, 0, 7); g.fill(); g.fillRect(gx + gw * 0.3, gy + gh * 0.66, gw * 0.4, gh * 0.34); }
    } else if (mode === 'dark') {
      S2.vg(g, gx, gy, gw, gh, [[0, '#2b3649'], [1, '#0f131d']]);
    } else {
      S2.vg(g, gx, gy, gw, gh, [[0, o.sky1 || '#bcdcf0'], [0.55, o.sky2 || '#6f9ab8'], [1, '#35526c']]);
    }
    g.fillStyle = 'rgba(255,255,255,0.17)';
    g.beginPath(); g.moveTo(gx, gy + gh * 0.5); g.lineTo(gx + gw * 0.55, gy); g.lineTo(gx + gw * 0.85, gy); g.lineTo(gx, gy + gh * 0.8); g.fill();
    g.fillStyle = o.frame || '#4a4038';
    if (w > 9) g.fillRect(gx + gw / 2 - 0.3, gy, 0.6, gh);
    g.fillRect(gx, gy + gh * 0.32, gw, 0.6);
    if (o.shut) {                                                 // persianas
      const cl = o.shut, cover = o.state === undefined ? 1 : o.state;
      if (cover > 0) {
        const sh = gh * cover;
        g.fillStyle = cl; g.fillRect(gx, gy, gw, sh);
        g.fillStyle = shade(cl, -0.22);
        for (let ly = gy + 0.8; ly < gy + sh; ly += 1.3) g.fillRect(gx, ly, gw, 0.4);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(gx, gy + sh - 0.8, gw, 0.8);
      }
    }
    if (o.flaps) {                                                // contraventanas abiertas
      g.fillStyle = o.flaps;
      g.fillRect(x - w * 0.36, y, w * 0.32, h); g.fillRect(x + w + w * 0.04, y, w * 0.32, h);
      g.fillStyle = shade(o.flaps, -0.25);
      for (let ly = y + 1; ly < y + h; ly += 1.4) { g.fillRect(x - w * 0.36, ly, w * 0.32, 0.4); g.fillRect(x + w + w * 0.04, ly, w * 0.32, 0.4); }
    }
    if (o.sill !== false) {
      g.fillStyle = o.sill || '#e8dec6'; g.fillRect(x - 1.6, y + h + 0.5, w + 3.2, 1.5);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 1.6, y + h + 2, w + 3.2, 1.3);
    }
  },
  balcony(g, x, y, w, o = {}) {
    const col = o.iron || '#1d1f22';
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.moveTo(x, y + 2.3); g.lineTo(x + w, y + 2.3); g.lineTo(x + w - 1, y + 7); g.lineTo(x + 1, y + 7); g.fill();  // sombra en la pared
    g.fillStyle = o.slab || '#cfc6b0'; g.fillRect(x, y, w, 2.3);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, y, w, 0.5);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, y + 1.7, w, 0.6);
    g.fillStyle = col; g.fillRect(x, y - 7.2, w, 0.7);
    for (let bx = x + 0.4; bx < x + w; bx += 2.1) g.fillRect(bx, y - 6.6, 0.45, 6.6);
    g.fillRect(x, y - 0.8, w, 0.6);
    g.fillRect(x, y - 7.2, 0.7, 7.2); g.fillRect(x + w - 0.7, y - 7.2, 0.7, 7.2);
    if (o.plant) {
      g.fillStyle = '#9a5a3a'; g.fillRect(x + 2, y - 3.2, 3.4, 3.2);
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#3f8f3f' : '#2b6f2d'; g.beginPath(); g.arc(x + 3.7 + (i - 3) * 0.8, y - 4.4 - (i % 3), 1.5, 0, 7); g.fill(); }
    }
  },
  cornice(g, x, y, w, col) {
    g.fillStyle = col; g.fillRect(x - 2, y - 3.6, w + 4, 3.6);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - 2, y - 3.6, w + 4, 0.6);
    g.fillStyle = shade(col, -0.2); g.fillRect(x - 2, y - 1.2, w + 4, 1.2);
    S2.vg(g, x, y, w, 7, [[0, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0)']]);       // sombra bajo la cornisa
  },
  // fachada completa con plantas, ventanas, balcones y suciedad
  facade(g, o) {
    const { x, y, w, h, base, r } = o;
    S2.vg(g, x, y, w, h, [[0, shade(base, 0.12)], [0.7, base], [1, shade(base, -0.2)]]);
    S2.grain(g, x, y, w, h, Math.round(w * h / 18), r, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.07)'], 0.9);
    if (o.brick) {
      g.fillStyle = 'rgba(0,0,0,0.14)';
      for (let yy = y; yy < y + h; yy += 3.4) { g.fillRect(x, yy, w, 0.35); for (let xx = x + ((Math.round(yy / 3.4) % 2) ? 0 : 3.5); xx < x + w; xx += 7) g.fillRect(xx, yy, 0.35, 3.4); }
    }
    const fh = o.fh || 26, gh = o.groundH === undefined ? 34 : o.groundH, floors = Math.max(1, Math.floor((h - gh - 10) / fh));
    const cw = o.cw || 22, n = Math.max(1, Math.floor((w - 6) / cw)), ww = o.ww || 11, wh = o.wh || fh - 10;
    for (let f = 0; f < floors; f++) {
      const fy = y + 10 + f * fh;
      for (let c = 0; c < n; c++) {
        const wx = x + (w - n * cw) / 2 + c * cw + (cw - ww) / 2;
        let glass = 'sky';
        if (o.night) glass = r() < (o.lit || 0.35) ? 'lit' : 'dark';
        else if (r() < (o.lit || 0.1)) glass = 'lit';
        const closed = r() < 0.45;
        S2.win(g, wx, fy, ww, wh, { r, glass, frame: o.frame, shut: o.shut && (closed || glass === 'sky' && r() < 0.3) ? o.shut : null, state: closed ? 1 : 0.4, flaps: o.flaps && !closed ? o.flaps : null, sill: o.sill, sky1: o.sky1, sky2: o.sky2 });
        if (o.balcony && f > 0) S2.balcony(g, wx - 3, fy + wh + 2.2, ww + 6, { plant: r() < 0.4, iron: o.iron, slab: o.slab });
      }
      if (f < floors - 1 || gh > 0) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, fy + fh - 3.2, w, 0.7); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, fy + fh - 2.5, w, 0.5); }
    }
    // manchas de lluvia bajo las ventanas
    for (let i = 0; i < w / 5; i++) { const sx = x + r() * w, sy = y + 12 + r() * (h - 50); S2.vg(g, sx, sy, 1.1, 8 + r() * 18, [[0, 'rgba(0,0,0,0.07)'], [1, 'rgba(0,0,0,0)']]); }
    S2.cornice(g, x, y, w, o.trim || shade(base, 0.28));
    S2.hg(g, x + w - 9, y, 9, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]);        // borde en sombra
    S2.hg(g, x, y, 5, h, [[0, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,0)']]);    // borde con sol
  },
  // escaparate de tienda con toldo, cartel y reflejos
  shop(g, x, y, w, h, o = {}) {
    const r = o.r || Math.random;
    g.fillStyle = o.frame || '#2a2622'; g.fillRect(x - 2, y - 2, w + 4, h + 2);
    const gx = x + 1.5, gw = w - 3, gh = h - 9;
    const night = o.night;
    S2.vg(g, gx, y + 7, gw, gh, night ? [[0, '#ffe7a8'], [1, '#c9843a']] : [[0, '#a9c4d4'], [1, '#52727e']]);
    g.fillStyle = night ? 'rgba(60,30,10,0.55)' : 'rgba(20,30,40,0.5)';                    // interior
    for (let i = 0; i < w / 14; i++) { const ix = gx + 3 + r() * (gw - 8), ih = 6 + r() * (gh - 14); g.fillRect(ix, y + 7 + gh - ih, 4 + r() * 5, ih); }
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(gx, y + 7 + gh); g.lineTo(gx + gw * 0.45, y + 7); g.lineTo(gx + gw * 0.7, y + 7); g.lineTo(gx + gw * 0.2, y + 7 + gh); g.fill();
    g.fillStyle = o.frame || '#2a2622';
    for (let px = gx + gw / 3; px < gx + gw - 2; px += gw / 3) g.fillRect(px - 0.5, y + 7, 1, gh);
    if (o.awning) {
      const a = o.awning, aw = w + 6, ay = y - 1, ah = 9;
      for (let i = 0; i < Math.ceil(aw / 6); i++) {
        g.fillStyle = i % 2 ? a[1] : a[0];
        g.beginPath(); g.moveTo(x - 3 + i * 6, ay); g.lineTo(x + 3 + i * 6, ay); g.lineTo(x + 3 + i * 6, ay + ah); g.arc(x + i * 6, ay + ah, 3, 0, Math.PI); g.closePath(); g.fill();
      }
      S2.vg(g, x - 3, ay, aw, ah + 3, [[0, 'rgba(255,255,255,0.18)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]);
      S2.vg(g, x - 2, ay + ah + 3, w + 4, 10, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]);
    }
  },

  // ---------- suelo ----------
  // acera en perspectiva: las losas se hacen más grandes hacia abajo
  pavers(g, y0, o = {}) {
    const r = seeded(o.seed || 5), W = 480, H = 270;
    S2.vg(g, 0, y0, W, H - y0, [[0, o.c1 || '#aaa59c'], [1, o.c2 || '#8b867d']]);
    const n = o.rows || 6;
    for (let k = 0; k < n; k++) {
      const ya = y0 + (H - y0) * Math.pow(k / n, 1.35), yb = y0 + (H - y0) * Math.pow((k + 1) / n, 1.35);
      const sw = (o.slab || 24) * (1 + (k + 1) / n * 1.7), off = (k % 2) * sw / 2;
      for (let x = ((W / 2 + off) % sw) - sw; x < W + sw; x += sw) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; g.fillRect(x, ya, sw, yb - ya);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 0.3, ya, 0.6, yb - ya);
        g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 0.3, ya, 0.4, yb - ya);
      }
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, yb - 0.4, W, 0.8);
      g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(0, yb + 0.4, W, 0.5);
    }
    S2.grain(g, 0, y0, W, H - y0, 900, r, ['rgba(0,0,0,0.1)', 'rgba(255,255,255,0.08)', 'rgba(70,60,50,0.12)'], 0.9);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,0.07)'; g.beginPath(); g.ellipse(r() * W, y0 + 8 + r() * (H - y0 - 8), 6 + r() * 14, 1.5 + r() * 3, 0, 0, 7); g.fill(); }   // manchas
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(220,210,200,0.45)'; g.beginPath(); g.arc(r() * W, y0 + 6 + r() * (H - y0 - 6), 0.7, 0, 7); g.fill(); }                // chicles
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.4;                                                                                                                     // grietas
    for (let i = 0; i < 3; i++) { let cx = r() * W, cy = y0 + 6 + r() * (H - y0 - 6); g.beginPath(); g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (r() - 0.3) * 6; cy += (r() - 0.5) * 3; g.lineTo(cx, cy); } g.stroke(); }
  },
  curb(g, y, o = {}) {
    S2.vg(g, 0, y, 480, 2.4, [[0, '#d8d3c8'], [1, '#b7b1a4']]);                  // cara superior
    S2.vg(g, 0, y + 2.4, 480, 2.8, [[0, '#8f897d'], [1, '#6c675d']]);            // cara frontal
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y + 5.2, 480, 1.2);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for (let x = 17; x < 480; x += 34) g.fillRect(x, y, 0.6, 5.2);               // juntas
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, y, 480, 0.5);
  },
  road(g, y0, y1, o = {}) {
    const r = seeded(o.seed || 9);
    S2.vg(g, 0, y0, 480, y1 - y0, [[0, o.c1 || '#4a4a50'], [1, o.c2 || '#35353a']]);
    S2.grain(g, 0, y0, 480, y1 - y0, 700, r, ['rgba(255,255,255,0.1)', 'rgba(0,0,0,0.18)'], 0.8);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(r() * 480, y0 + 3 + r() * (y1 - y0 - 4), 8 + r() * 14, 1 + r(), 0, 0, 7); g.fill(); }
    if (o.dash !== false) { g.fillStyle = 'rgba(235,235,225,0.85)'; for (let x = (o.dashOff || 0); x < 480; x += 36) g.fillRect(x, (y0 + y1) / 2 - 0.4, 18, 0.9); }
    if (o.manhole) { const mx = o.manhole, my = y0 + (y1 - y0) * 0.45; g.fillStyle = '#26262a'; g.beginPath(); g.ellipse(mx, my, 6, 1.6, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 0.4; g.beginPath(); g.ellipse(mx, my, 4.5, 1.1, 0, 0, 7); g.stroke(); }
  },
  // calle completa: acera lejana, bordillo, calzada, bordillo cercano y acera donde luchan
  ground(g, o = {}) {
    const r = seeded(o.seed || 7);
    S2.vg(g, 0, 203, 480, 11, [[0, o.far1 || '#b9b4a8'], [1, o.far2 || '#9d988c']]);
    for (let x = 0; x < 480; x += 14) { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, 203, 0.4, 11); }
    S2.grain(g, 0, 203, 480, 11, 160, r, ['rgba(0,0,0,0.1)', 'rgba(255,255,255,0.08)'], 0.8);
    S2.curb(g, 213.6);
    S2.road(g, 219, 228, o.road || {});
    S2.curb(g, 228);
    S2.pavers(g, 233.4, o.pav || {});
    // sombras alargadas que caen hacia la derecha
    if (o.shadow) for (const [sx, sw] of o.shadow) { S2.poly(g, [[sx, 203], [sx + sw, 203], [sx + sw + 46, 270], [sx + 46, 270]], 'rgba(10,15,40,0.2)'); }
  },

  // ---------- objetos ----------
  tree(g, x, y, s, r, o = {}) {                // plátano de calle
    const ht = (o.ht || 58) * s, trunk = o.trunk || '#80735f';
    S2.poly(g, [[x - 3.2 * s, y], [x - 2.2 * s, y - ht], [x + 2.2 * s, y - ht], [x + 3.6 * s, y]], shade(trunk, -0.1));
    g.fillStyle = shade(trunk, 0.12); g.beginPath(); g.moveTo(x - 3.2 * s, y); g.lineTo(x - 2.2 * s, y - ht); g.lineTo(x - 0.4 * s, y - ht); g.lineTo(x - 1 * s, y); g.fill();
    for (let i = 0; i < 9; i++) { g.fillStyle = r() < 0.5 ? 'rgba(160,170,120,0.5)' : 'rgba(60,50,40,0.4)'; g.beginPath(); g.ellipse(x + (r() - 0.5) * 4 * s, y - r() * ht, (1 + r() * 1.5) * s, (1.5 + r() * 3) * s, 0, 0, 7); g.fill(); }
    const lc = o.leaf || '#4f8f2f', cn = o.n || 46, cr = (o.cr || 34) * s;
    const blobs = [];
    for (let i = 0; i < cn; i++) { const a = r() * 6.283, d = Math.sqrt(r()); blobs.push([x + Math.cos(a) * d * cr * 1.15, y - ht - cr * 0.35 + Math.sin(a) * d * cr * 0.8, (6 + r() * 7) * s]); }
    blobs.sort((a, b) => a[1] - b[1]);
    for (const [bx, by, br] of blobs) {
      const k = Math.max(0, Math.min(1, (by - (y - ht - cr * 1.2)) / (cr * 1.7)));
      const dark = shade(lc, -0.18 - k * 0.25), lite = shade(lc, 0.22 - k * 0.15);
      const gr = g.createRadialGradient(bx - br * 0.3, by - br * 0.35, br * 0.1, bx, by, br);
      gr.addColorStop(0, lite); gr.addColorStop(1, dark);
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    }
    // Hojas pequeñas en las ramas iluminadas, con semilla independiente.
    const leafRnd = seeded(1 + Math.abs(Math.round(x * 31 + y)));
    for (const [bx, by, br] of blobs) for (let j = 0; j < 18; j++) {
      const a = leafRnd() * Math.PI * 2, d = br * Math.sqrt(leafRnd());
      g.fillStyle = Math.sin(a) < 0 ? '#f6f7a43a' : '#102d2638';
      g.beginPath(); g.ellipse(bx + Math.cos(a) * d, by + Math.sin(a) * d, s * 1.7, s * 0.72, a, 0, 7); g.fill();
    }
    for (let i = 0; i < cn * 0.6; i++) { g.fillStyle = 'rgba(255,255,200,0.2)'; g.fillRect(x + (r() - 0.5) * cr * 2, y - ht - cr * 0.9 + r() * cr * 1.1, 1, 1); }
  },
  lamp(g, x, y, h, o = {}) {
    const col = o.col || '#2c3a34';
    S2.poly(g, [[x - 2.6, y], [x - 1.2, y - 7], [x + 1.2, y - 7], [x + 2.6, y]], shade(col, -0.1));
    g.fillStyle = col; g.fillRect(x - 0.9, y - h, 1.8, h - 6);
    g.fillStyle = shade(col, 0.3); g.fillRect(x - 0.9, y - h, 0.5, h - 6);
    g.fillStyle = col; g.fillRect(x - 2, y - 8, 4, 1.4);
    g.beginPath(); g.arc(x, y - h, 2.2, 0, 7); g.fill();
    g.fillRect(x - 6, y - h - 2.5, 12, 1.2);
    for (const sx of o.double ? [-1, 1] : [0]) {
      const lx = x + sx * 6;
      g.fillStyle = col; g.beginPath(); g.moveTo(lx - 3.2, y - h - 2.2); g.lineTo(lx + 3.2, y - h - 2.2); g.lineTo(lx + 2, y - h - 6); g.lineTo(lx - 2, y - h - 6); g.fill();
      g.fillStyle = o.on ? '#fff0b0' : '#cfd8d8'; g.fillRect(lx - 2.4, y - h - 2.2, 4.8, 2.6);
      if (o.on) { S2.glow(g, lx, y - h, 28, '#ffd27a', 0.55); S2.poly(g, [[lx - 2, y - h + 1], [lx + 2, y - h + 1], [lx + 20, y], [lx - 20, y]], 'rgba(255,220,140,0.05)'); }
    }
  },
  car(g, x, y, col, o = {}) {                  // y = suelo bajo las ruedas
    const s = o.s || 1, f = o.flip ? -1 : 1;
    g.save(); g.translate(x, y); g.scale(f * s, s);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 0.5, 30, 2.4, 0, 0, 7); g.fill();
    const body = new Path2D();
    body.moveTo(-27, -3); body.lineTo(-27.4, -9); body.quadraticCurveTo(-27, -11.2, -23, -11.8); body.lineTo(-19, -12.3); body.lineTo(-14.5, -17.6);
    body.quadraticCurveTo(-13.5, -18.4, -10, -18.4); body.lineTo(5, -18.4); body.quadraticCurveTo(8, -18.3, 10, -16.2); body.lineTo(16, -12.2);
    body.lineTo(24, -11.2); body.quadraticCurveTo(27.4, -10.6, 27.6, -8); body.lineTo(27.4, -3); body.closePath();
    const gr = g.createLinearGradient(0, -18.4, 0, -3); gr.addColorStop(0, shade(col, 0.3)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, -0.35));
    g.fillStyle = gr; g.fill(body);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-14, -18.2, 22, 0.6);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-27, -6.6, 54.6, 0.5);
    const win = g.createLinearGradient(0, -17.2, 0, -12.3); win.addColorStop(0, '#9ec0d4'); win.addColorStop(1, '#2d3f50');
    g.fillStyle = win; g.beginPath(); g.moveTo(-18, -12.5); g.lineTo(-13.6, -17); g.lineTo(4.6, -17); g.lineTo(8.8, -12.5); g.closePath(); g.fill();
    g.fillStyle = shade(col, -0.3); g.fillRect(-4.6, -17, 0.9, 4.6);
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(-12, -12.5); g.lineTo(-8, -17); g.lineTo(-5.4, -17); g.lineTo(-9.4, -12.5); g.fill();
    g.fillStyle = o.taxi ? '#fff3b0' : '#ffe9a0'; g.fillRect(25, -10, 2.4, 2); g.fillStyle = '#d33'; g.fillRect(-27.4, -9.6, 1.6, 2.4);
    if (o.taxi) { g.fillStyle = '#111'; g.fillRect(-27, -9, 54, 0.1); g.fillStyle = '#10b020'; g.fillRect(-2, -20, 5, 1.8); }
    for (const wx of [-16, 16.5]) {
      g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(wx, -4, 5.3, 0, Math.PI, true); g.fill();
      g.fillStyle = '#16161a'; g.beginPath(); g.arc(wx, -3.9, 4.3, 0, 7); g.fill();
      const rg = g.createRadialGradient(wx - 0.8, -4.7, 0.3, wx, -3.9, 2.9); rg.addColorStop(0, '#e6e8ea'); rg.addColorStop(1, '#6d7278');
      g.fillStyle = rg; g.beginPath(); g.arc(wx, -3.9, 2.8, 0, 7); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc(wx, -3.9, 0.7, 0, 7); g.fill();
    }
    g.restore();
  },
  bush(g, x, y, s, r, col = '#2f7a35') {
    for (let i = 0; i < 14; i++) {
      const bx = x + (r() - 0.5) * 24 * s, by = y - r() * 10 * s, br = (4 + r() * 4) * s;
      const gr = g.createRadialGradient(bx - br * 0.3, by - br * 0.3, 0.5, bx, by, br); gr.addColorStop(0, shade(col, 0.25)); gr.addColorStop(1, shade(col, -0.3));
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    }
  },
  person(g, x, y, top, pants, s = 1, skin = '#d9a98a', hair = '#2a1a10', o = {}) {   // transeúnte lejano con más volumen
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(0, 0, 6, 1.3, 0, 0, 7); g.fill();
    S2.vg(g, -3.8, -15, 3.2, 15, [[0, pants], [1, shade(pants, -0.3)]]); S2.vg(g, 0.6, -15, 3.2, 15, [[0, shade(pants, -0.1)], [1, shade(pants, -0.35)]]);
    g.fillStyle = '#1a1a1a'; g.fillRect(-4, -1.4, 3.6, 1.4); g.fillRect(0.5, -1.4, 3.6, 1.4);
    const tg = g.createLinearGradient(-5, 0, 5, 0); tg.addColorStop(0, shade(top, 0.15)); tg.addColorStop(1, shade(top, -0.3));
    g.fillStyle = tg; g.fillRect(-5, -28, 10, 14);
    g.fillStyle = skin; g.fillRect(-1, -30, 2, 3); g.beginPath(); g.arc(0, -33, 4.6, 0, 7); g.fill();
    g.fillStyle = hair; g.beginPath(); g.arc(0, -34, 4.7, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.fillStyle = skin; g.fillRect(-6.4, -27, 1.6, 10); g.fillRect(4.8, -27, 1.6, 10);
    if (o.bag) { g.fillStyle = o.bag; g.fillRect(-7, -22, 3, 7); }
    g.restore();
  },
  // sombra de objetos grandes sobre la acera
  castShadow(g, x, w, y0 = 233, y1 = 262, lean = 36, a = 0.22) { S2.poly(g, [[x, y0], [x + w, y0], [x + w + lean, y1], [x + lean * 0.9, y1]], `rgba(10,15,35,${a})`); },
  bollard(g, x, y) { S2.vg(g, x - 1.4, y - 7, 2.8, 7, [[0, '#6a6a70'], [1, '#2c2c30']]); g.fillStyle = '#9a9aa0'; g.beginPath(); g.arc(x, y - 7, 1.4, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 2, y, 3, 0.8, 0, 0, 7); g.fill(); },
  bench(g, x, y, w = 28) {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + w / 2 + 2, y + 0.5, w / 2 + 3, 1.6, 0, 0, 7); g.fill();
    g.fillStyle = '#222'; g.fillRect(x + 2, y - 6, 1.4, 6); g.fillRect(x + w - 3.4, y - 6, 1.4, 6);
    for (let i = 0; i < 3; i++) { S2.vg(g, x, y - 13 + i * 2.2, w, 1.7, [[0, '#9a6a3a'], [1, '#6a4524']]); }
    S2.vg(g, x, y - 7, w, 1.8, [[0, '#9a6a3a'], [1, '#6a4524']]); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, y - 13, w, 0.4);
  },
};

