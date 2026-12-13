// ============================================================
//  Ataques secretos (modo súper). Cada uno devuelve un controlador:
//  { dur, freezeOpp, update(t), draw(ctx, clock) }
//  y puede añadir efectos duraderos a game.fx.
// ============================================================
'use strict';

const rand = (a, b) => a + Math.random() * (b - a);

// Golpe de súper: no se puede bloquear (se esquiva saltando o agachándose)
function superHit(game, att, def, dmg, o = {}) {
  const a = {
    unblockable: true, isSuper: true, level: 'mid', strong: !!o.strong,
    hitstun: o.hitstun ?? 14, blockstun: 10, push: o.push ?? 1.5, knockdown: !!o.knockdown,
  };
  const hb = def.hurtbox();
  return game.resolveHit(att, def, a, Math.round(o.maxFraction ? def.maxHp * o.maxFraction : dmg * att.def.stats.power), o.x ?? def.x, o.y ?? hb.y + hb.h * 0.4);
}

function boxHits(def, x, y, w, h) {
  const hb = def.hurtbox();
  return x < hb.x + hb.w && x + w > hb.x && y < hb.y + hb.h && y + h > hb.y;
}

function drawTremblingLips(ctx, x, y, width, pulse, clock) {
  const wobble = Math.sin(clock * 1.7) * pulse;
  const scale = width * (1 + pulse * 1.65) / 32;
  ctx.save();
  ctx.translate(x + wobble, y + 1.6 * wobble);
  ctx.scale(scale, scale * (1 + 0.18 * wobble));
  ctx.rotate(wobble * 0.09);
  ctx.strokeStyle = '#510921'; ctx.lineWidth = 1.5;
  ctx.fillStyle = '#ed2457';
  ctx.beginPath(); ctx.moveTo(-16, 0);
  ctx.bezierCurveTo(-9, -4, -6, -10, 0, -6);
  ctx.bezierCurveTo(6, -10, 9, -4, 16, 0);
  ctx.bezierCurveTo(9, 13 + wobble * 4, -9, 13 + wobble * 4, -16, 0);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#450720'; ctx.beginPath();
  ctx.ellipse(0, 0, 13, 1.2 + pulse * 2 + wobble, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffc7d4'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 5 + wobble); ctx.quadraticCurveTo(-3, 7 + wobble, 1, 6 + wobble); ctx.stroke();
  ctx.restore();
}

// Mosaico "censurado"
function drawCensored(ctx, x, y, w, h, clock, label = true) {
  const cell = 4;
  for (let i = 0; i < w; i += cell) for (let j = 0; j < h; j += cell) {
    const n = Math.sin((i * 13 + j * 7 + Math.floor(clock / 4) * 3)) * 0.5 + 0.5;
    ctx.fillStyle = n > 0.66 ? '#f2a7a0' : n > 0.33 ? '#e48a84' : '#d07068';
    ctx.fillRect(x + i, y + j, Math.min(cell, w - i), Math.min(cell, h - j));
  }
  if (label) {
    const bh = Math.min(9, h);
    ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y + h / 2 - bh / 2, w + 6, bh);
    ctx.font = `bold ${Math.max(5, bh - 2)}px Impact, sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CENSURADO', x + w / 2, y + h / 2 + 0.5);
  }
}

function speech(ctx, x, y, text) {
  // quien habla mueve la boca
  if (typeof Game !== 'undefined' && Game.p1) for (const f of [Game.p1, Game.p2]) if (Math.abs(f.x - x) < 1) f.talkFrame = Game.clock;
  ctx.font = 'bold 9px Arial, sans-serif';
  const w = ctx.measureText(text).width + 12;
  const bx = Math.max(4, Math.min(GAME.W - w - 4, x - w / 2));
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y - 16, w, 16, 5) : ctx.rect(bx, y - 16, w, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x + 4, y); ctx.fill();
  ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 6, y - 8);
}

// Corazones de Gala dibujados a mano en el lienzo.
function drawHeart(ctx, x, y, size, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(size, size);
  ctx.beginPath(); ctx.moveTo(0, 0.9);
  ctx.bezierCurveTo(-1.9, -0.3, -0.6, -1.5, 0, -0.6);
  ctx.bezierCurveTo(0.6, -1.5, 1.9, -0.3, 0, 0.9);
  ctx.fillStyle = '#ff398a'; ctx.fill(); ctx.strokeStyle = '#fff2db'; ctx.lineWidth = 0.12; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-0.45, -0.46, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Un único impacto. La fuerza y los contraataques no multiplican el porcentaje.
function familySuper(game, f, opp, hug, junior) {
  const dir = f.facing, start = f.x;
  const impact = hug ? 48 : 36;
  const color = f.def.aura;
  let x, y;
  return {
    dur: impact + 38, freezeOpp: true,
    update(t) {
      f.superPose = t < 12 ? 'windup' : hug ? 'abrazo' : 'grito';
      if (t === 12) {
        f.say(null, impact);
        if (hug) [523, 659, 784, 1047].forEach((hz, i) => Sfx._tone(hz, hz, 0.28, 0.14, 'sine', i * 0.1));
        else {
          Sfx._tone(285, 960, 0.5, 0.18, 'triangle');
          Sfx._tone(430, 1440, 0.45, 0.09, 'sine');
        }
      }
      if (hug && t >= 12 && t <= 38) {
        const k = (t - 12) / 26;
        f.x = start + (opp.x - dir * 36 - start) * k * k * (3 - 2 * k);
        f.x = Math.max(26, Math.min(GAME.W - 26, f.x));
      }
      if (t === impact) {
        this.freezeOpp = false;
        x = opp.x; y = opp.y - 44 * opp.def.build.h;
        // La invulnerabilidad de levantarse se conserva mientras dura la escena.
        const hit = superHit(game, f, opp, 34, { maxFraction: junior ? GAME.FAMILY_DAMAGE : 0, knockdown: true, strong: true, x, y });
        if (hit) {
          game.flash = 3; game.shake = 9;
          game.burst(x, y, color, 18, true);
          if (junior) game.popup('−80 %', Math.max(42, Math.min(438, x)), y - 51, color);
        }
      }
      if (t === impact + 12) f.superPose = 'win';
    },
    draw(ctx, clock, t) {
      if (t < 12) return;
      ctx.save();
      const elapsed = t - impact;
      const cy = f.y - 58 * f.def.build.h;
      if (elapsed < 0 && hug) {
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + t * 0.09;
          drawHeart(ctx, f.x + Math.cos(a) * 32, cy + Math.sin(a) * 43, 4.5, Math.sin(a) * 0.3);
        }
      } else if (elapsed < 0) {
        const reach = Math.abs(opp.x - f.x);
        ctx.translate(f.x + 10 * dir, cy); ctx.scale(dir, 1);
        for (let i = 0; i < 5; i++) {
          const k = (t - 12 - i * 3) / (impact - 12);
          if (k < 0) continue;
          const radius = 9 + k * reach;
          ctx.beginPath(); ctx.ellipse(0, 0, radius, 10 + k * 65, 0, -1.1, 1.1);
          ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
        }
      } else {
        const k = elapsed / 38;
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 14; i++) {
          const a = i * Math.PI / 7, r = (i % 2 ? 80 : 56) * Math.sqrt(k);
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r - k * 24;
          if (hug) drawHeart(ctx, px, py, 5 + i % 4, a * 0.3 - 1);
          else {
            ctx.strokeStyle = i % 2 ? color : '#fff'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * 16, py + Math.sin(a) * 16); ctx.stroke();
          }
        }
      }
      ctx.restore();
    },
  };
}

const SUPERS = {
  grito(game, f, opp) { return familySuper(game, f, opp, false, true); },
  abrazo(game, f, opp) { return familySuper(game, f, opp, true, true); },
  onda(game, f, opp) { return familySuper(game, f, opp, false, false); },
  fiesta(game, f, opp) { return familySuper(game, f, opp, true, false); },

  // ---------- NACHO: ATAQUE PENE ----------
  pene(game, f, opp) {
    let len = 0;
    const hits = [32, 44, 56, 70];
    return {
      dur: 90,
      update(t) {
        f.superPose = t < 20 ? 'windup' : 'special';
        if (t >= 20 && t < 32) len = (t - 20) / 12 * 110;
        if (t > 76) len = Math.max(0, len - 14);
        if (t === 20) Sfx.special();
        if (hits.includes(t)) {
          const x0 = f.facing === 1 ? f.x + 8 : f.x - 8 - len;
          if (boxHits(opp, x0, f.y - 52, len, 30)) {
            const last = t === hits[hits.length - 1];
            superHit(game, f, opp, last ? 12 : 7, { knockdown: last, strong: last, push: last ? 3 : 1, x: f.x + f.facing * len, y: f.y - 38 });
          }
        }
      },
      draw(ctx, clock) {
        if (len <= 0) return;
        const wob = Math.sin(clock * 0.8) * 2;
        const x0 = f.facing === 1 ? f.x + 8 : f.x - 8 - len;
        drawCensored(ctx, x0, f.y - 44 + wob, len, 14, clock);
      },
    };
  },

  // ---------- JAVI / EL MIRA: ¿CONOCES A JAVITO? ----------
  javito(game, f, opp) {
    return {
      dur: 330, freezeOpp: true,
      update(t) {
        f.superPose = t < 190 ? 'idle' : t < 262 ? 'win' : 'punch';
        if (t === 1 || t === 100 || t === 190) Sfx.select();
        if (t === 262) { f.x = Math.max(30, Math.min(GAME.W - 30, opp.x - f.facing * 34)); Sfx.whoosh(); }
        if (t === 272) {
          game.flash = 10; game.shake = 12; Sfx.ko();
          opp.split = 70;
          superHit(game, f, opp, 38, { knockdown: true, strong: true, push: 2.5 });
        }
      },
      draw(ctx, clock, t) {
        const hy = f.y - 106 * f.def.build.h;
        if (t < 100) speech(ctx, f.x, hy, '¿Quieres conocer a Javito?');
        else if (t < 190) speech(ctx, f.x, hy, 'Este soy yo, Javi...');
        else if (t < 262) {
          speech(ctx, f.x, hy, '...y este es Javito.');
          drawCensored(ctx, f.x + f.facing * 9 - 1.5, f.y - 33, 3, 3, clock, false);
          if (Math.floor(clock / 6) % 2) { ctx.strokeStyle = '#ffd000'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(f.x + f.facing * 9, f.y - 31.5, 5, 0, Math.PI * 2); ctx.stroke(); }
        }
        if (t >= 268 && t < 290) {
          ctx.save(); ctx.globalAlpha = 1 - (t - 268) / 22;
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.shadowColor = '#ff2a4a'; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.moveTo(opp.x - 60, opp.y - 20); ctx.lineTo(opp.x + 60, opp.y - 60); ctx.stroke();
          ctx.restore();
        }
      },
    };
  },

  // ---------- ALEX: TIEMBLA LABIO ----------
  labio(game, f, opp) {
    return {
      dur: 96, freezeOpp: true,
      update(t) {
        f.superPose = 'idle';
        f.lipPulse = Math.min(1, t / 24, (96 - t) / 18);
        this.tremor = Math.max(0, Math.min(1, (t - 18) / 42, (96 - t) / 30));
        if (t < 78 && t % 6 === 0) Sfx._tone(115 + t, 65, 0.11, 0.18, 'triangle');
        if (t === 60) superHit(game, f, opp, 0, { maxFraction: 0.2, strong: true, knockdown: true });
      },
      draw(ctx, clock, t) {
        if (!f.lipOrigin || t < 12) return;
        ctx.save();
        ctx.translate(...f.lipOrigin); ctx.scale(f.facing, 1);
        ctx.shadowColor = '#ff165c'; ctx.shadowBlur = 8;
        for (let start = 12; start <= 60; start += 12) {
          const age = t - start;
          if (age < 0 || age > 36) continue;
          const radius = 16 + age * Math.max(4, Math.abs(opp.x - f.x) / 24);
          ctx.globalAlpha = (1 - age / 36) * f.lipPulse;
          ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * 0.76, 0, -1.25, 1.25);
          ctx.strokeStyle = '#ff3169'; ctx.lineWidth = 4; ctx.stroke();
          ctx.strokeStyle = '#ffe7f1'; ctx.lineWidth = 1.4; ctx.stroke();
        }
        ctx.restore();
      },
      onEnd() { f.lipPulse = 0; f.lipOrigin = null; },
    };
  },

  // ---------- VÍCTOR: MIRADA ACERO AZUL ----------
  acero(game, f, opp) {
    return {
      dur: 160, freezeOpp: true,
      update(t) {
        f.superPose = 'idle';
        f.eyesGlow = t > 10;
        if (t === 40) Sfx.special();
        if (t >= 46 && t <= 136 && (t - 46) % 10 === 0) {
          const last = t === 136;
          superHit(game, f, opp, last ? 7 : 3, { knockdown: last, strong: last, hitstun: 12, push: last ? 3 : 0.4 });
        }
        if (t >= 40 && t <= 140 && t % 2 === 0) {
          const hb = opp.hurtbox();
          game.burst(opp.x, hb.y + hb.h * 0.35, '#9fe8ff', 2, false);
        }
        if (t >= 150) f.eyesGlow = false;
      },
      draw(ctx, clock, t) {
        if (t < 40 || t > 140) return;
        const hb = opp.hurtbox();
        const tx = opp.x, ty = hb.y + hb.h * 0.35;
        ctx.save();
        ctx.lineCap = 'round';
        f.beamEyes?.forEach(([ex, ey], i) => {
            const offset = (i ? 1 : -1) * 3;
            ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(tx, ty + offset);
            ctx.strokeStyle = '#1473ff99'; ctx.lineWidth = 6 + Math.sin(clock); ctx.stroke();
            ctx.strokeStyle = '#24dfff'; ctx.lineWidth = 3; ctx.stroke();
            ctx.strokeStyle = '#f0ffff'; ctx.lineWidth = 1.3; ctx.stroke();
        });
        ctx.restore();
      },
    };
  },

  // ---------- MARC / CUELLA: ATAQUE CASTOR ----------
  castor(game, f, opp) {
    return {
      dur: 34,
      update(t) {
        f.superPose = t < 18 ? 'windup' : 'special';
        if (t === 18) { Sfx.special(); game.fx.push(makeBeaver(game, f, opp)); }
      },
      draw(ctx, clock, t) { if (t < 18) speech(ctx, f.x, f.y - 106, '¡CASTOOOR!'); },
    };
  },

  // ---------- LAIO: ATAQUE METRALLETA ----------
  metralletas(game, f, opp) {
    return {
      dur: 112,
      update(t) {
        f.superPose = 'special';
        if (t >= 18 && t <= 100 && t % 4 === 0) {
          Sfx.tick(); Sfx._noise(0.04, 2500, 0.2, 'highpass');
          game.fx.push(makeBullet(game, f, opp, f.x + f.facing * 26, f.y - 60 + rand(-1.5, 1.5)));
        }
      },
      draw(ctx, clock, t) {
        // dos metralletas en las manos
        for (const dy of [-2, 3]) {
          ctx.fillStyle = '#1a1a1a';
          const gx = f.facing === 1 ? f.x + 18 : f.x - 34;
          ctx.fillRect(gx, f.y - 62 + dy, 16, 4);
          ctx.fillRect(f.facing === 1 ? gx + 2 : gx + 10, f.y - 59 + dy, 4, 5);
          if (t >= 18 && t <= 100 && t % 4 < 2) {
            ctx.fillStyle = '#ffe066';
            const mx = f.facing === 1 ? gx + 17 : gx - 6;
            ctx.beginPath(); ctx.moveTo(mx, f.y - 60 + dy); ctx.lineTo(mx + f.facing * 6, f.y - 63 + dy); ctx.lineTo(mx + f.facing * 6, f.y - 57 + dy); ctx.fill();
          }
        }
      },
    };
  },

  // ---------- DAVID: COMBO DEL MALOTE ----------
  malote(game, f, opp) {
    let locked = false, end = 40, hitsDone = 0;
    return {
      get dur() { return end; },
      update(t) {
        if (t < 10) { f.superPose = 'windup'; f.vx = 0; return; }
        if (!locked) {
          f.superPose = 'punch'; f.vx = f.facing * 6;
          if (Math.abs(opp.x - f.x) < 34 && !opp.air && opp.state !== 'down' && opp.state !== 'ko') { locked = true; f.vx = 0; end = t + 60; game.freezeOppSoft = true; }
          return;
        }
        f.vx = 0;
        f.superPose = 'punchloop';
        if (t % 7 === 0 && hitsDone < 6) { hitsDone++; superHit(game, f, opp, 4, { hitstun: 20, push: 0.3 }); }
        if (t === end - 12) { f.superPose = 'kick'; superHit(game, f, opp, 10, { knockdown: true, strong: true, push: 3 }); }
        if (t >= end - 12) f.superPose = 'kick';
      },
      draw() {},
      onEnd() { game.freezeOppSoft = false; },
    };
  },

  // ---------- EDUARDO: ATAQUE BIRRA ----------
  birras(game, f, opp) {
    return {
      dur: 60,
      update(t) {
        f.superPose = 'win';
        if (t === 5) Sfx.special();
        if (t >= 10 && t < 60 && t % 6 === 0) game.fx.push(makeBottle(game, f, opp, opp.x + rand(-34, 34), -10 - rand(0, 30)));
      },
      draw(ctx, clock, t) { if (t < 40) speech(ctx, f.x, f.y - 106, '¡Invito yo!'); },
    };
  },

  // ---------- ELÍAS: ATAQUE PITI ----------
  cigarro(game, f, opp) {
    return {
      dur: 84,
      update(t) {
        f.superPose = t < 60 ? 'idle' : 'special';
        if (t < 60 && t % 8 === 0) game.particles.push({ x: f.x + f.facing * 12, y: f.y - 76, vx: rand(-0.2, 0.2), vy: -0.5, life: 40, max: 40, color: '#d8d8d8', size: 3 });
        if (t === 60) { Sfx.whoosh(); game.fx.push(makeCigarette(game, f, opp)); }
      },
      draw(ctx, clock, t) {
        if (t < 60) {
          const cx = f.x + f.facing * 9, cy = f.y - 74 * f.def.build.h;
          ctx.fillStyle = '#fff'; ctx.fillRect(f.facing === 1 ? cx : cx - 7, cy, 7, 1.6);
          ctx.fillStyle = t % 10 < 5 ? '#ff5a00' : '#ffb000'; ctx.fillRect(f.facing === 1 ? cx + 7 : cx - 8, cy, 1.5, 1.6);
          if (t > 10) speech(ctx, f.x, f.y - 106, '*fuuuuu*');
        }
      },
    };
  },

  // ---------- ÓSCAR / XOSKI: MODO DIABLO ----------
  xoski(game, f, opp) {
    let dir = f.facing, lastHit = -99;
    return {
      dur: 190,
      update(t) {
        f.hidden = t > 12 && t < 182;
        f.superPose = 'idle';
        if (t <= 12) return;
        if (t < 182) {
          f.vx = dir * 5.2;
          const m = GAME.STAGE_MARGIN + 16;
          if ((f.x <= m && dir < 0) || (f.x >= GAME.W - m && dir > 0)) dir = -dir;
          if (t % 3 === 0) game.particles.push({ x: f.x + rand(-14, 14), y: GAME.GROUND - rand(0, 6), vx: -dir * rand(0.5, 1.5), vy: -rand(0.2, 1), life: 18, max: 18, color: '#9a7a5a', size: 2 });
          if (t % 10 === 0) Sfx.whoosh();
          if (t - lastHit >= 11 && boxHits(opp, f.x - 16, f.y - 70, 32, 70)) {
            lastHit = t;
            superHit(game, f, opp, 4, { hitstun: 14, push: dir * 0 + 1.2 });
          }
        } else { f.vx = 0; f.hidden = false; }
      },
      draw(ctx, clock, t) {
        if (!f.hidden) return;
        ctx.save(); ctx.translate(f.x, f.y);
        for (let i = 0; i < 9; i++) {
          const y = -6 - i * 8, w = 8 + i * 2.6;
          const off = Math.sin(clock * 0.9 + i) * 4;
          ctx.fillStyle = i % 2 ? '#7a0010' : '#c0182a';
          ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.ellipse(off, y, w, 4, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (FACES[f.def.face]) {
          ctx.save(); ctx.translate(Math.sin(clock * 0.9) * 5, -46); ctx.scale(Math.cos(clock * 0.7) > 0 ? 1 : -1, 1);
          drawFaceIcon(ctx, f.def.face, 0, 0, 22); ctx.restore();
        }
        ctx.fillStyle = '#c80000';
        ctx.beginPath(); ctx.moveTo(-6, -56); ctx.lineTo(-10, -66); ctx.lineTo(-2, -57); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -56); ctx.lineTo(10, -66); ctx.lineTo(2, -57); ctx.fill();
        ctx.restore();
      },
      onEnd() { f.hidden = false; },
    };
  },
};

// ---------- LACOMA: SONRISA DESLUMBRANTE (provisional) ----------
SUPERS.sonrisa = function (game, f, opp) {
  return {
    dur: 100, freezeOpp: true,
    update(t) {
      f.superPose = t < 30 ? 'idle' : 'win';
      if (t === 30) { game.flash = 14; Sfx.bell(); Sfx.special(); }
      if (t === 34) superHit(game, f, opp, 6, { hitstun: 70, push: 0.3 });
      if (t === 54) superHit(game, f, opp, 6, { hitstun: 60, push: 0.3 });
      if (t === 74) superHit(game, f, opp, 10, { knockdown: true, strong: true, push: 2.5 });
    },
    draw(ctx, clock, t) {
      const fx = f.x + f.facing * 2, fy = f.y - 82 * f.def.build.h;
      if (t < 34) {
        // destello en los dientes
        const s = 2 + (t / 30) * 10;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(clock * 0.1);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * 0.25 : s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.fill(); ctx.restore();
        if (t > 8) speech(ctx, f.x, f.y - 106, '😁 *TING*');
      } else if (t < 80) {
        // rayos de luz y rival mareado
        ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff6a0';
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(opp.x, opp.y - 90); ctx.lineTo(opp.x, opp.y); ctx.fill(); ctx.restore();
        drawDizzy(ctx, opp.x, opp.y - 100 * opp.def.build.h, clock);
      }
    },
  };
};

function drawDizzy(ctx, x, y, clock) {
  for (let i = 0; i < 3; i++) {
    const a = clock * 0.15 + i * Math.PI * 2 / 3;
    const sx = x + Math.cos(a) * 12, sy = y + Math.sin(a) * 3;
    ctx.fillStyle = '#ffe14a';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) { const b = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 1.4 : 3.4; ctx.lineTo(sx + Math.cos(b) * r, sy + Math.sin(b) * r); }
    ctx.fill();
  }
}

// ---------- Entidades de los súper ----------
function makeBeaver(game, f, opp) {
  const b = { x: f.x + f.facing * 18, dir: f.facing, attached: false, t: 0, chomps: 0, gone: false };
  return {
    update() {
      b.t++;
      if (!b.attached) {
        b.x += b.dir * 3.8;
        if (!opp.air && opp.state !== 'ko' && Math.abs(opp.x - b.x) < 14) { b.attached = true; b.t = 0; }
        if (b.x < -30 || b.x > GAME.W + 30) return false;
      } else if (!b.gone) {
        b.x = opp.x - b.dir * 6;
        if (b.t % 12 === 0 && b.chomps < 5) { b.chomps++; Sfx.hit(false); superHit(game, f, opp, 4, { hitstun: 18, push: 0.2, y: opp.y - 20 }); }
        if (b.t === 72) { superHit(game, f, opp, 8, { knockdown: true, strong: true, push: 2.5 }); b.gone = true; b.dir = -b.dir; }
      } else { b.x += b.dir * 4; if (b.x < -30 || b.x > GAME.W + 30) return false; }
      return true;
    },
    draw(ctx, clock) {
      const y = b.attached && !b.gone ? opp.y - 26 : GAME.GROUND;
      ctx.save(); ctx.translate(b.x, y); ctx.scale(b.dir, 1);
      const hop = b.attached ? Math.sin(clock * 0.6) * 2 : -Math.abs(Math.sin(clock * 0.5)) * 3;
      ctx.translate(0, hop);
      ctx.fillStyle = '#5a3418'; ctx.beginPath(); ctx.ellipse(-12, -3, 8, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();   // cola
      ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(0, -7, 10, 7, 0, 0, Math.PI * 2); ctx.fill();        // cuerpo
      ctx.beginPath(); ctx.arc(9, -11, 5.5, 0, Math.PI * 2); ctx.fill();                                            // cabeza
      ctx.fillStyle = '#000'; ctx.fillRect(10, -13, 1.6, 1.6); ctx.fillRect(14, -11, 1.6, 1.2);
      ctx.fillStyle = '#fff'; ctx.fillRect(12.5, -8.5, 1.4, 3); ctx.fillRect(14, -8.5, 1.4, 3);                       // dientes
      ctx.fillStyle = '#6a4220'; ctx.fillRect(-4, -2, 3, 3); ctx.fillRect(4, -2, 3, 3);
      ctx.restore();
    },
  };
}

function makeBullet(game, f, opp, x, y) {
  const p = { x, y, vx: f.facing * 9 };
  return {
    update() {
      p.x += p.vx;
      if (boxHits(opp, p.x - 2, p.y - 1, 4, 2)) { superHit(game, f, opp, 2, { hitstun: 10, push: 0.5, x: p.x, y: p.y }); return false; }
      return p.x > -10 && p.x < GAME.W + 10;
    },
    draw(ctx) { ctx.fillStyle = '#ffe066'; ctx.fillRect(p.x - 3, p.y - 0.8, 6, 1.6); },
  };
}

function makeBottle(game, f, opp, x, y) {
  const b = { x, y, vy: 1, rot: rand(0, 6) };
  return {
    update() {
      b.vy += 0.22; b.y += b.vy; b.rot += 0.25;
      if (boxHits(opp, b.x - 3, b.y - 6, 6, 12)) {
        superHit(game, f, opp, 5, { hitstun: 16, push: 0.3, x: b.x, y: b.y }); Sfx.block();
        for (let i = 0; i < 8; i++) game.particles.push({ x: b.x, y: b.y, vx: rand(-2, 2), vy: rand(-2.5, 0), life: 20, max: 20, color: '#5aa040', size: 2 });
        return false;
      }
      if (b.y > GAME.GROUND - 2) {
        Sfx.block();
        for (let i = 0; i < 6; i++) game.particles.push({ x: b.x, y: GAME.GROUND - 2, vx: rand(-2, 2), vy: rand(-2, 0), life: 18, max: 18, color: '#7ac05a', size: 2 });
        return false;
      }
      return true;
    },
    draw(ctx) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      ctx.fillStyle = '#3d7a2a'; ctx.fillRect(-2.5, -4, 5, 9); ctx.fillRect(-1.2, -8, 2.4, 4);
      ctx.fillStyle = '#e8e0c0'; ctx.fillRect(-2.5, -1, 5, 3);
      ctx.restore();
    },
  };
}

function makeCigarette(game, f, opp) {
  const c = { x: f.x + f.facing * 16, y: f.y - 60, vx: f.facing * 4.4, vy: -1.6 };
  return {
    update() {
      c.vy += 0.07; c.x += c.vx; c.y += c.vy;
      if (game.clock % 2 === 0) game.particles.push({ x: c.x, y: c.y, vx: 0, vy: -0.4, life: 22, max: 22, color: '#cfcfcf', size: 2 });
      if (boxHits(opp, c.x - 3, c.y - 2, 6, 4)) {
        const dmg = Math.max(10, Math.floor(opp.hp * 0.5) / f.def.stats.power);
        superHit(game, f, opp, dmg, { knockdown: true, strong: true, push: 2, x: c.x, y: c.y });
        game.fx.push(makeSmoke(game, f, opp));
        return false;
      }
      return c.y < GAME.GROUND && c.x > -10 && c.x < GAME.W + 10;
    },
    draw(ctx) {
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(c.vy, c.vx));
      ctx.fillStyle = '#fff'; ctx.fillRect(-4, -0.9, 7, 1.8);
      ctx.fillStyle = '#d08a3a'; ctx.fillRect(-4, -0.9, 2, 1.8);
      ctx.fillStyle = '#ff5a00'; ctx.fillRect(3, -0.9, 1.4, 1.8);
      ctx.restore();
    },
  };
}

function makeSmoke(game, f, opp) {
  let t = 0;
  return {
    update() {
      t++;
      if (t % 30 === 0 && opp.hp > 1 && opp.state !== 'ko') { opp.hp = Math.max(1, opp.hp - 2); opp.flash = 2; }
      if (t % 4 === 0) game.particles.push({ x: opp.x + rand(-12, 12), y: opp.y - rand(10, 70), vx: rand(-0.3, 0.3), vy: -0.3, life: 40, max: 40, color: '#bdbdbd', size: 4 });
      return t < 240;
    },
    draw() {},
  };
}
