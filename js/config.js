// ============================================================
//  MATHERHAPERS — configuración general, luchadores y mundos
// ============================================================
'use strict';

const GAME = {
  name: 'MATHERHAPERS',
  version: '0.18.0',
  W: 480,            // coordenadas lógicas del mundo
  H: 270,
  VH: 270,           // alto visible (en móviles alargados se recorta cielo para llenar la pantalla)
  VY: 0,             // recorte por arriba del mundo
  RES: 2,            // el canvas real es W*RES x H*RES (para que se vean las caras)
  GROUND: 240,
  STAGE_MARGIN: 14,
  ROUND_TIME: 60,
  ROUNDS_TO_WIN: 2,
  GRAVITY: 0.34,
  WAVE_BOSS: 5,       // un jefe cada cinco oleadas
  RANK_LIMIT: 100,    // mejores partidas guardadas en el navegador
  CROWD_IDLE: 7 * 60, // tiempo sin contacto hasta los abucheos
  FAMILY_DAMAGE: 0.8, // fracción de la vida máxima del rival
  METER_MAX: 4,          // golpes seguidos sin recibir daño para transformarse
  POWER_TIME: 20 * 60,   // frames que dura la transformación si no usas el ataque secreto
  WINS_PER_UNLOCK: 2,    // victorias necesarias para desbloquear el siguiente mundo
};

// face: imagen recortada en img/caras/ · faceLaugh: boca abierta/risa · faceAlt: otro ángulo · faceWin: al ganar
// colors: jacket (americana), shirt (camisa), tie (corbata), pants, shoes, skin (manos)
// tie: 'long' | 'bow' | 'none'
// alter: cómo se ve al transformarse (si tiene alter ego)
// super: id del ataque secreto (ver js/supers.js)
const CHARACTERS = [
  {
    id: 'nacho', name: 'NACHO', face: 'nacho', faceWin: 'nacho2', faceAlt: 'nacho_alt', desc: 'Barba de leyenda y gafas de sol',
    stats: { speed: 1.05, power: 1.1, jump: 1.0, health: 105 },
    build: { w: 1.05, h: 1.02 }, tie: 'long',
    colors: { skin: '#c8936a', jacket: '#1f2f6b', shirt: '#f2f2f2', tie: '#e07a1f', pants: '#1f2f6b', shoes: '#2a1a10' },
    special: { name: 'Bola naranja', color: '#ff8a1f', core: '#fff1c2', speed: 4.4, dmg: 11 },
    super: 'pene', superName: 'ATAQUE PENE', aura: '#ffd000',
  },
  {
    id: 'javi', name: 'JAVI', face: 'javi', faceLaugh: 'javi_laugh', faceAlt: 'javi_alt', desc: 'Tranquilo... hasta que aparece El Mira',
    stats: { speed: 1.0, power: 1.05, jump: 0.98, health: 108 },
    build: { w: 1.12, h: 1.0 }, tie: 'long',
    colors: { skin: '#e8b89a', jacket: '#8a8d93', shirt: '#ffffff', tie: '#2346b8', pants: '#7d8087', shoes: '#151515' },
    special: { name: 'Gemelo azul', color: '#3d7bff', core: '#dfe9ff', speed: 4.2, dmg: 11 },
    alter: { name: 'EL MIRA', colors: { jacket: '#121212', pants: '#121212', tie: '#b3001b' }, shades: true },
    super: 'javito', superName: '¿CONOCES A JAVITO?', aura: '#ff2a4a',
  },
  {
    id: 'alex', name: 'ALEX', face: 'alex', faceLaugh: 'alex_laugh', desc: 'Medio Murguia. El de la pajarita',
    stats: { speed: 1.12, power: 0.95, jump: 1.08, health: 98 },
    build: { w: 1.0, h: 1.02 }, tie: 'bow',
    colors: { skin: '#e9b896', jacket: '#141c33', shirt: '#ffffff', tie: '#101830', pants: '#141c33', shoes: '#0d0d0d' },
    special: { name: 'Destello', color: '#5ad1ff', core: '#ffffff', speed: 5.0, dmg: 10 },
    alter: { name: 'LOS MURGUIA', twin: 'victor' },
    super: 'murgia', superName: 'MIRADA ACERO AZUL', aura: '#3da5ff',
  },
  {
    id: 'victor', name: 'VÍCTOR', face: 'victor', faceLaugh: 'victor_laugh', desc: 'La otra mitad Murguia',
    stats: { speed: 1.05, power: 1.05, jump: 1.0, health: 102 },
    build: { w: 1.04, h: 1.02 }, tie: 'long',
    colors: { skin: '#dba582', jacket: '#2343a8', shirt: '#dfe8f5', tie: '#9a1b1b', pants: '#2343a8', shoes: '#1a120c' },
    special: { name: 'Destello', color: '#5ad1ff', core: '#ffffff', speed: 4.8, dmg: 10 },
    alter: { name: 'LOS MURGUIA', twin: 'alex' },
    super: 'murgia', superName: 'MIRADA ACERO AZUL', aura: '#3da5ff',
  },
  {
    id: 'marc', name: 'MARC', face: 'marc', faceLaugh: 'marc_laugh', desc: 'Sonrisa peligrosa. Esconde a Cuella',
    stats: { speed: 1.0, power: 1.08, jump: 1.0, health: 104 },
    build: { w: 1.05, h: 1.03 }, tie: 'long',
    colors: { skin: '#e2ae8a', jacket: '#1a2140', shirt: '#f2c6d6', tie: '#1a2140', pants: '#1a2140', shoes: '#111111' },
    special: { name: 'Gemelo rojo', color: '#ff4060', core: '#ffe0e6', speed: 4.4, dmg: 11 },
    alter: { name: 'CUELLA', colors: { jacket: '#5a3a1e', pants: '#3a2614', tie: '#d9a400' } },
    super: 'castor', superName: 'ATAQUE CASTOR', aura: '#c07a2a',
  },
  {
    id: 'laio', name: 'LAIO', face: 'laio', faceLaugh: 'laio_laugh', faceAlt: 'laio_alt', desc: 'Mirada fría, gatillo fácil',
    stats: { speed: 1.18, power: 0.95, jump: 1.1, health: 95 },
    build: { w: 0.94, h: 1.04 }, tie: 'long',
    colors: { skin: '#e0b090', jacket: '#22305e', shirt: '#e0e6f0', tie: '#c41e2a', pants: '#22305e', shoes: '#0d0d0d' },
    special: { name: 'Balazo', color: '#ffe066', core: '#ffffff', speed: 6.0, dmg: 9 },
    super: 'metralletas', superName: 'ATAQUE METRALLETA', aura: '#ffcc00',
  },
  {
    id: 'david', name: 'DAVID', face: 'david', faceLaugh: 'david_laugh', faceAlt: 'david_alt', desc: 'Chulería en traje gris',
    stats: { speed: 1.08, power: 1.0, jump: 1.02, health: 100 },
    build: { w: 1.0, h: 1.06 }, tie: 'none',
    colors: { skin: '#d8a27e', jacket: '#7d8088', shirt: '#1c1c1c', tie: '#1c1c1c', pants: '#74777f', shoes: '#141414' },
    special: { name: 'Colilla', color: '#ff7a3d', core: '#fff0c0', speed: 4.6, dmg: 11 },
    super: 'malote', superName: 'COMBO DEL MALOTE', aura: '#ff5a1a',
  },
  {
    id: 'eduardo', name: 'EDUARDO', face: 'eduardo', faceWin: 'eduardo2', faceLaugh: 'eduardo2', desc: 'Calvo, gafas y birra en mano',
    stats: { speed: 0.92, power: 1.15, jump: 0.95, health: 112 },
    build: { w: 1.02, h: 1.08 }, tie: 'long',
    colors: { skin: '#e6b594', jacket: '#2a4fb0', shirt: '#ffffff', tie: '#9ec3e6', pants: '#2a4fb0', shoes: '#111111' },
    special: { name: 'Chapa', color: '#e0c060', core: '#fff6d0', speed: 4.0, dmg: 12 },
    super: 'birras', superName: 'ATAQUE BIRRA', aura: '#ffb000',
  },
  {
    id: 'elias', name: 'ELÍAS', face: 'elias', faceAlt: 'elias_alt', desc: 'Gafas de sol y siempre un piti',
    stats: { speed: 1.1, power: 1.0, jump: 1.05, health: 96 },
    build: { w: 0.95, h: 1.04 }, tie: 'long',
    colors: { skin: '#c99470', jacket: '#18213d', shirt: '#ffffff', tie: '#1f5fe0', pants: '#18213d', shoes: '#6a3a1a' },
    special: { name: 'Calada', color: '#cfcfcf', core: '#ffffff', speed: 4.0, dmg: 10 },
    super: 'cigarro', superName: 'ATAQUE PITI', aura: '#bdbdbd',
  },
  {
    id: 'oscar', name: 'ÓSCAR', face: 'oscar', faceLaugh: 'oscar_laugh', desc: 'Camisa roja y energía infinita',
    stats: { speed: 1.15, power: 1.0, jump: 1.05, health: 100 },
    build: { w: 1.06, h: 1.02 }, tie: 'long', noJacket: true,
    colors: { skin: '#e8b090', jacket: '#c0182a', shirt: '#c0182a', tie: '#141414', pants: '#141414', shoes: '#141414' },
    special: { name: 'Torbellino', color: '#ff3040', core: '#ffd0d0', speed: 4.8, dmg: 10 },
    alter: { name: 'XOSKI', colors: { jacket: '#7a0010', shirt: '#7a0010' }, horns: true },
    super: 'xoski', superName: 'MODO DIABLO', aura: '#ff2020',
  },
  {
    id: 'lacoma', name: 'LACOMA', face: 'lacoma', desc: 'Sonrisa de anuncio y pajarita',
    stats: { speed: 1.12, power: 0.98, jump: 1.1, health: 98 },
    build: { w: 0.96, h: 1.05 }, tie: 'bow',
    colors: { skin: '#e6b08c', jacket: '#1c2340', shirt: '#a8c8e8', tie: '#151a30', pants: '#ecebe4', shoes: '#6a4a2a' },
    special: { name: 'Destello', color: '#fff6a0', core: '#ffffff', speed: 5.0, dmg: 10 },
    super: 'sonrisa', superName: 'SONRISA DESLUMBRANTE', aura: '#fff27a',
  },
  {
    id: 'mateo', name: 'MATEO', face: 'mateo', junior: true, desc: 'Hijo de Alex · Puede atacar dos veces en el aire',
    stats: { speed: 1.24, power: 1.22, jump: 1.16, health: 120 },
    build: { w: 0.9, h: 0.91 }, tie: 'bow',
    colors: { skin: '#e5ad80', jacket: '#0864ad', shirt: '#fffce1', tie: '#ffba22', pants: '#123064', shoes: '#1b2141' },
    special: { name: 'Eco azul', color: '#18e4ff', core: '#fff6a3', speed: 6.2, dmg: 13 },
    super: 'grito', superName: 'SÚPER GRITO', aura: '#2edefc',
  },
  {
    id: 'gala', name: 'GALA', face: 'gala', junior: true, desc: 'Un abrazo que hace temblar Barcelona',
    stats: { speed: 1.16, power: 1.12, jump: 1.1, health: 110 },
    build: { w: 0.9, h: 0.9 }, tie: 'bow',
    colors: { skin: '#f0b18c', jacket: '#af277d', shirt: '#fff1db', tie: '#ffe479', pants: '#52276e', shoes: '#371848' },
    special: { name: 'Chispa rosa', color: '#ff56af', core: '#ffeff9', speed: 5.3, dmg: 11 },
    super: 'abrazo', superName: 'SÚPER ABRAZO', aura: '#ff58ab',
  },
];

// Golpe propio de pie. step = avance total durante la preparación.
// lift marca la altura de la mano al impactar y arc la curva del golpe.
const SIGNATURES = {
  mateo:   { name: 'Trueno', startup: 5, recovery: 11, reach: 28, step: 10, lift: 54, arc: 14, dmg: 10, push: 4.6 },
  gala:    { name: 'Pirueta', startup: 7, recovery: 13, reach: 26, step: 9, lift: 51, arc: -11, dmg: 9, push: 3.8 },
  nacho:   { name: 'Barbazo',       startup: 9,  recovery: 16, reach: 25, step: 7,  lift: 56, arc: 12,  dmg: 10, push: 4.2 },
  javi:    { name: 'El portazo',    startup: 11, recovery: 18, reach: 30, step: 3,  lift: 46, arc: -13, dmg: 11, push: 5.6 },
  alex:    { name: 'Rayo Murguia',   startup: 6,  recovery: 11, reach: 27, step: 6,  lift: 49, arc: 2,   dmg: 7,  push: 2.4 },
  victor:  { name: 'Gancho azul',   startup: 8,  recovery: 15, reach: 22, step: 8,  lift: 61, arc: 19,  dmg: 10, push: 3.2 },
  marc:    { name: 'Tala troncos',  startup: 10, recovery: 19, reach: 23, step: 4,  lift: 38, arc: -18, dmg: 9,  push: 3.0, knockdown: true },
  laio:    { name: 'Visto y no visto', startup: 5, recovery: 10, reach: 20, step: 9, lift: 47, arc: 0, dmg: 6, push: 2.0 },
  david:   { name: 'El vacile',     startup: 8,  recovery: 14, reach: 31, step: 2,  lift: 51, arc: -5,  dmg: 8,  push: 3.8 },
  eduardo: { name: 'Última ronda',  startup: 13, recovery: 22, reach: 24, step: 5,  lift: 45, arc: 13,  dmg: 12, push: 4.0, knockdown: true },
  elias:   { name: 'Cortahúmos',    startup: 9,  recovery: 15, reach: 32, step: 0,  lift: 42, arc: -9,  dmg: 9,  push: 5.0 },
  oscar:   { name: 'Carga roja',    startup: 10, recovery: 19, reach: 21, step: 16, lift: 43, arc: 7,   dmg: 9,  push: 4.8 },
  lacoma:  { name: 'Sonrisa fugaz', startup: 7,  recovery: 13, reach: 24, step: 7,  lift: 55, arc: 16,  dmg: 8,  push: 3.0 },
};

// ---------- Segunda ropa ("CALLE") de cada luchador ----------
// style: 'suit' (traje) | 'tshirt' (camiseta) | 'hoodie' (sudadera) | 'chandal' | 'stripes' (camiseta a rayas)
// jacket = color principal de la prenda de arriba, stripe = rayas / detalles
const STREET_OUTFITS = {
  mateo:   { style: 'chandal', colors: { jacket: '#104a92', pants: '#082554', stripe: '#ffe251', shoes: '#fcf2ce' } },
  gala:    { style: 'hoodie', colors: { jacket: '#ec5389', pants: '#49236a', stripe: '#ffdc89', shoes: '#fff1df' } },
  nacho:   { style: 'chandal', colors: { jacket: '#151515', pants: '#151515', stripe: '#e07a1f', shoes: '#f2f2f2' } },
  javi:    { style: 'hoodie',  colors: { jacket: '#6b6f78', pants: '#2b3a5a', stripe: '#ffffff', shoes: '#e8e8e8' } },
  alex:    { style: 'tshirt',  colors: { jacket: '#f4f4f4', pants: '#3a5a8a', shoes: '#f0f0f0' } },
  victor:  { style: 'tshirt',  colors: { jacket: '#1b2a55', pants: '#3a5a8a', shoes: '#ffffff' } },
  marc:    { style: 'stripes', colors: { jacket: '#1e5ac8', stripe: '#ffffff', pants: '#1e3a8a', shoes: '#111111' } },
  laio:    { style: 'chandal', colors: { jacket: '#b3121c', pants: '#b3121c', stripe: '#ffffff', shoes: '#111111' } },
  david:   { style: 'tshirt',  colors: { jacket: '#1a1a1a', pants: '#55585f', shoes: '#ffffff' } },
  eduardo: { style: 'tshirt',  colors: { jacket: '#2aa198', pants: '#c8b08a', shoes: '#6a4a2a' } },
  elias:   { style: 'hoodie',  colors: { jacket: '#121212', pants: '#22304a', stripe: '#dddddd', shoes: '#ffffff' } },
  oscar:   { style: 'chandal', colors: { jacket: '#5a2a8a', pants: '#5a2a8a', stripe: '#ffd000', shoes: '#ffffff' } },
  lacoma:  { style: 'tshirt',  colors: { jacket: '#2e7d32', pants: '#3a5a8a', shoes: '#ffffff' } },
};
CHARACTERS.forEach(c => {
  c.outfits = [
    { name: 'TRAJE', style: 'suit', colors: {}, tie: c.tie, noJacket: c.noJacket },
    Object.assign({ name: 'CALLE', tie: 'none' }, STREET_OUTFITS[c.id] || { style: 'tshirt', colors: {} }),
  ];
});

// Devuelve el luchador con la ropa elegida aplicada
function applyOutfit(def, i = 0) {
  const o = def.outfits[i % def.outfits.length];
  return Object.assign({}, def, {
    colors: Object.assign({}, def.colors, o.colors),
    tie: o.tie || 'none', noJacket: !!o.noJacket, style: o.style || 'suit',
    outfitIdx: i, outfitName: o.name,
  });
}

// Huecos de la cuadrícula para luchadores que aún no están
const LOCKED_SLOTS = 0;

const DIFFICULTIES = ['FÁCIL', 'NORMAL', 'DIFÍCIL'];

// ---------- Mundos (escenarios) ----------
// Los 'unlocked: true' están desde el principio. El resto se desbloquean
// en orden ganando combates. Los que no tienen 'draw' aún están por diseñar.
const STAGES = [
  { id: 'calle',    name: 'EL CALLEJÓN',         place: 'Eixample, Barcelona',      unlocked: true },
  { id: 'terraza',  name: 'LA TERRAZA',          place: 'Bar de barrio, BCN',       unlocked: true },
  { id: 'parque',   name: 'EL PARQUE',           place: 'Bancos del barrio',        unlocked: true },
  { id: 'piramides',name: 'PARQUE DE LAS PIRÁMIDES', place: 'Calle Industria, BCN', unlocked: true },
  { id: 'papa',     name: 'NO SE LO DIGAS A PAPÁ', place: 'Puerta del pub',         unlocked: true },
  // v0.8: cinco mundos más desde el principio (con mucho más detalle)
  { id: 'maristas',   name: 'COLEGIO MARISTAS',    place: 'La puerta del cole',        unlocked: true },
  { id: 'sanjuan',    name: 'PASEO DE SANT JOAN',   place: 'Con el Arc de Triomf',      unlocked: true },
  { id: 'snack',      name: 'EL SNACK',            place: 'Bocatas de madrugada',      unlocked: true },
  { id: 'discoteca',  name: 'LA DISCOTECA',        place: 'Cola y alfombra roja',      unlocked: true },
  { id: 'ciutadella', name: 'PARQUE DE LA CIUTADELLA', place: 'La cascada',            unlocked: true },
  // Todos los mundos terminados están abiertos desde la primera partida.
  { id: 'topxic',   name: 'EL TOPXIC',           place: 'Puerta del pub', unlocked: true },
  { id: 'bolsa',    name: 'LA BOLSA',            place: 'Bar estilo Nueva York', unlocked: true },
  { id: 'sagrada',  name: 'SAGRADA FAMÍLIA',     place: 'El parque de enfrente', unlocked: true },
  { id: 'cine',     name: 'CINES DIAGONAL',      place: 'Avinguda Diagonal', unlocked: true },
  { id: 'espanyol', name: 'EL CAMPO',            place: 'Estadio perico', unlocked: true },
  { id: 'barceloneta', name: 'PLAYA DE LA BARCELONETA', place: 'Arena, mar y chiringuito', unlocked: true },
  { id: 'montjuic',   name: 'MONTJUÏC',           place: 'En lo alto de la montaña', unlocked: true },
  { id: 'ramblas',    name: 'LAS RAMBLAS',        place: 'Quioscos y plátanos', unlocked: true },
  { id: 'gotic',      name: 'BARRI GÒTIC',        place: 'Callejón de piedra', unlocked: true },
  { id: 'gracia',     name: 'PASSEIG DE GRÀCIA',  place: 'Modernismo y taxis', unlocked: true },
];
while (STAGES.length < 20) STAGES.push({ id: 'tbd' + STAGES.length, name: '???', place: 'Próximamente', tbd: true });

// ---------- Rig de caras (recortes por el contorno real de la cabeza) ----------
// Cada foto es un PNG/WebP de 256px sin fondo, con los ojos en horizontal a y=0.46.
// Posiciones en la foto (0..1): ojos [x,y], boca [x,y], mw = ancho de la boca, chin = barbilla,
// top = punto más alto del pelo, skin = color de piel (párpados, cuello, mejillas).
// shades = gafas de sol (no parpadea) · glasses = gafas normales · noJaw = no abre la boca (puro)
const FACE_RIG = {
  mateo: { eyes: [[0.402, 0.46], [0.6, 0.46]], mouth: [0.5, 0.66], mw: 0.17, chin: [0.5, 0.773], top: 0.03, skin: '#db9f77' },
  gala: { eyes: [[0.365, 0.46], [0.553, 0.46]], mouth: [0.46, 0.632], mw: 0.198, chin: [0.442, 0.765], top: 0.064, skin: '#e5a892' },
  nacho:       { eyes: [[0.384, 0.46], [0.588, 0.46]], mouth: [0.482, 0.636], mw: 0.139, chin: [0.487, 0.833], top: 0.141, skin: '#b05f64', shades: 1 },
  nacho2:      { eyes: [[0.517, 0.46], [0.68, 0.46]], mouth: [0.528, 0.677], mw: 0.125, chin: [0.532, 0.855], top: 0.176, skin: '#ab6058', noJaw: 1 },
  nacho_alt:   { eyes: [[0.578, 0.46], [0.685, 0.46]], mouth: [0.551, 0.611], mw: 0.087, chin: [0.481, 0.737], top: 0, skin: '#ae5f4d', shades: 1 },
  javi:        { eyes: [[0.449, 0.46], [0.641, 0.46]], mouth: [0.568, 0.649], mw: 0.203, chin: [0.522, 0.821], top: 0.066, skin: '#d79488' },
  javi_laugh:  { eyes: [[0.398, 0.46], [0.579, 0.46]], mouth: [0.534, 0.659], mw: 0.204, chin: [0.534, 0.789], top: 0.133, skin: '#b2797c' },
  javi_alt:    { eyes: [[0.51, 0.46], [0.675, 0.46]], mouth: [0.589, 0.675], mw: 0.178, chin: [0.585, 0.825], top: 0.063, skin: '#d59285' },
  alex:        { eyes: [[0.38, 0.46], [0.583, 0.46]], mouth: [0.479, 0.636], mw: 0.18, chin: [0.469, 0.793], top: 0.039, skin: '#d78c7b' },
  alex_laugh:  { eyes: [[0.449, 0.46], [0.648, 0.46]], mouth: [0.598, 0.641], mw: 0.199, chin: [0.561, 0.801], top: 0.063, skin: '#d68d7c' },
  victor:      { eyes: [[0.334, 0.46], [0.514, 0.46]], mouth: [0.402, 0.63], mw: 0.174, chin: [0.385, 0.784], top: 0.023, skin: '#874a55' },
  victor_laugh:{ eyes: [[0.44, 0.46], [0.608, 0.46]], mouth: [0.547, 0.642], mw: 0.168, chin: [0.538, 0.767], top: 0, skin: '#a16661' },
  marc:        { eyes: [[0.383, 0.46], [0.563, 0.46]], mouth: [0.465, 0.66], mw: 0.187, chin: [0.476, 0.83], top: 0.086, skin: '#ce8f85' },
  marc_laugh:  { eyes: [[0.315, 0.46], [0.578, 0.46]], mouth: [0.456, 0.634], mw: 0.209, chin: [0.426, 0.825], top: 0.137, skin: '#cc8d78', shades: 1 },
  laio:        { eyes: [[0.335, 0.46], [0.501, 0.46]], mouth: [0.381, 0.674], mw: 0.147, chin: [0.356, 0.786], top: 0.066, skin: '#c7988c' },
  laio_laugh:  { eyes: [[0.39, 0.46], [0.554, 0.46]], mouth: [0.484, 0.676], mw: 0.158, chin: [0.536, 0.809], top: 0.172, skin: '#b78a8a' },
  laio_alt:    { eyes: [[0.376, 0.46], [0.523, 0.46]], mouth: [0.414, 0.693], mw: 0.144, chin: [0.41, 0.828], top: 0.145, skin: '#c7968a' },
  david:       { eyes: [[0.384, 0.46], [0.58, 0.46]], mouth: [0.468, 0.644], mw: 0.166, chin: [0.473, 0.754], top: 0.121, skin: '#c09581' },
  david_laugh: { eyes: [[0.386, 0.46], [0.586, 0.46]], mouth: [0.495, 0.64], mw: 0.2, chin: [0.501, 0.755], top: 0.051, skin: '#bf9483' },
  david_alt:   { eyes: [[0.365, 0.46], [0.57, 0.46]], mouth: [0.469, 0.635], mw: 0.204, chin: [0.462, 0.73], top: 0.055, skin: '#bf9382' },
  eduardo:     { eyes: [[0.422, 0.46], [0.616, 0.46]], mouth: [0.53, 0.646], mw: 0.151, chin: [0.542, 0.861], top: 0.133, skin: '#b28e8a', glasses: 1 },
  eduardo2:    { eyes: [[0.396, 0.46], [0.594, 0.46]], mouth: [0.451, 0.642], mw: 0.16, chin: [0.48, 0.813], top: 0.188, skin: '#876a7b', glasses: 1 },
  elias:       { eyes: [[0.338, 0.46], [0.519, 0.46]], mouth: [0.42, 0.659], mw: 0.163, chin: [0.429, 0.786], top: 0.113, skin: '#a67671', shades: 1 },
  elias_alt:   { eyes: [[0.306, 0.46], [0.454, 0.46]], mouth: [0.347, 0.634], mw: 0.121, chin: [0.37, 0.78], top: 0.145, skin: '#a67671', shades: 1 },
  oscar:       { eyes: [[0.303, 0.46], [0.512, 0.46]], mouth: [0.414, 0.631], mw: 0.191, chin: [0.381, 0.786], top: 0.074, skin: '#c76e51' },
  oscar_laugh: { eyes: [[0.34, 0.46], [0.534, 0.46]], mouth: [0.44, 0.646], mw: 0.157, chin: [0.429, 0.774], top: 0.172, skin: '#c98585' },
  lacoma:      { eyes: [[0.403, 0.46], [0.6, 0.46]], mouth: [0.479, 0.642], mw: 0.175, chin: [0.486, 0.774], top: 0.168, skin: '#ce8966' },
};
const FACE_RIG_DEFAULT = { eyes: [[0.4, 0.46], [0.6, 0.46]], mouth: [0.5, 0.64], mw: 0.18, chin: [0.5, 0.8], top: 0.1, skin: '#d29a80' };
function rigFor(imgId) { return FACE_RIG[String(imgId).replace(/_(hit|ko)$/, '')] || FACE_RIG_DEFAULT; }

// Frases (la boca se mueve mientras hablan)
const LINES = {
  intro: ['¡Vamos allá!', 'Hoy pagas tú las birras', '¿Preparado?', 'Te voy a dar una lección', 'Esto va a ser rápido', '¡Ven aquí!', 'No llores luego', '¿Tú otra vez?', 'Calienta, que sales'],
  reply: ['Eso ya lo veremos', '¡Ja! Ni de broma', 'Habla menos y pelea', 'Te espero', 'Qué miedo me das...', 'Venga, va'],
  win:   ['¡Demasiado fácil!', '¡La próxima invitas tú!', '¿Eso es todo?', '¡Toma ya!', 'Vuelve cuando entrenes', '¡Soy el mejor!'],
  hurt:  ['¡Ay!', '¡Uf!', '¡Auch!', '¡Oye!'],
  ko:    ['Nooo...', 'Me he resbalado...', 'Revancha...'],
  transform: ['¡AAAAAAH!', '¡AHORA VERÁS!', '¡MODO BESTIA!'],
};
function pickLine(kind, seed) { const a = LINES[kind]; return a[Math.abs(Math.floor(seed)) % a.length]; }
