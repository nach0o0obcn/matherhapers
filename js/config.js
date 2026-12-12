// ============================================================
//  MATHERHAPERS — configuración general, luchadores y mundos
// ============================================================
'use strict';

const GAME = {
  name: 'MATHERHAPERS',
  version: '0.8.0',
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
  METER_MAX: 4,          // golpes seguidos sin recibir daño para transformarse
  POWER_TIME: 20 * 60,   // frames que dura la transformación si no usas el ataque secreto
  WINS_PER_UNLOCK: 2,    // victorias necesarias para desbloquear el siguiente mundo
};

// face: imagen recortada en img/caras/
// colors: jacket (americana), shirt (camisa), tie (corbata), pants, shoes, skin (manos)
// tie: 'long' | 'bow' | 'none'
// alter: cómo se ve al transformarse (si tiene alter ego)
// super: id del ataque secreto (ver js/supers.js)
const CHARACTERS = [
  {
    id: 'nacho', name: 'NACHO', face: 'nacho', faceWin: 'nacho2', desc: 'Barba de leyenda y gafas de sol',
    stats: { speed: 1.05, power: 1.1, jump: 1.0, health: 105 },
    build: { w: 1.05, h: 1.02 }, tie: 'long',
    colors: { skin: '#c8936a', jacket: '#1f2f6b', shirt: '#f2f2f2', tie: '#e07a1f', pants: '#1f2f6b', shoes: '#2a1a10' },
    special: { name: 'Bola naranja', color: '#ff8a1f', core: '#fff1c2', speed: 4.4, dmg: 11 },
    super: 'pene', superName: 'ATAQUE PENE', aura: '#ffd000',
  },
  {
    id: 'javi', name: 'JAVI', face: 'javi', desc: 'Tranquilo... hasta que aparece El Mira',
    stats: { speed: 1.0, power: 1.05, jump: 0.98, health: 108 },
    build: { w: 1.12, h: 1.0 }, tie: 'long',
    colors: { skin: '#e8b89a', jacket: '#8a8d93', shirt: '#ffffff', tie: '#2346b8', pants: '#7d8087', shoes: '#151515' },
    special: { name: 'Gemelo azul', color: '#3d7bff', core: '#dfe9ff', speed: 4.2, dmg: 11 },
    alter: { name: 'EL MIRA', colors: { jacket: '#121212', pants: '#121212', tie: '#b3001b' }, shades: true },
    super: 'javito', superName: '¿CONOCES A JAVITO?', aura: '#ff2a4a',
  },
  {
    id: 'alex', name: 'ALEX', face: 'alex', desc: 'Medio Murgia. El de la pajarita',
    stats: { speed: 1.12, power: 0.95, jump: 1.08, health: 98 },
    build: { w: 1.0, h: 1.02 }, tie: 'bow',
    colors: { skin: '#e9b896', jacket: '#141c33', shirt: '#ffffff', tie: '#101830', pants: '#141c33', shoes: '#0d0d0d' },
    special: { name: 'Destello', color: '#5ad1ff', core: '#ffffff', speed: 5.0, dmg: 10 },
    alter: { name: 'GEMELOS MURGIA', twin: 'victor' },
    super: 'murgia', superName: 'MIRADA ACERO AZUL', aura: '#3da5ff',
  },
  {
    id: 'victor', name: 'VÍCTOR', face: 'victor', desc: 'La otra mitad Murgia',
    stats: { speed: 1.05, power: 1.05, jump: 1.0, health: 102 },
    build: { w: 1.04, h: 1.02 }, tie: 'long',
    colors: { skin: '#dba582', jacket: '#2343a8', shirt: '#dfe8f5', tie: '#9a1b1b', pants: '#2343a8', shoes: '#1a120c' },
    special: { name: 'Destello', color: '#5ad1ff', core: '#ffffff', speed: 4.8, dmg: 10 },
    alter: { name: 'GEMELOS MURGIA', twin: 'alex' },
    super: 'murgia', superName: 'MIRADA ACERO AZUL', aura: '#3da5ff',
  },
  {
    id: 'marc', name: 'MARC', face: 'marc', desc: 'Sonrisa peligrosa. Esconde a Cuéllar',
    stats: { speed: 1.0, power: 1.08, jump: 1.0, health: 104 },
    build: { w: 1.05, h: 1.03 }, tie: 'long',
    colors: { skin: '#e2ae8a', jacket: '#1a2140', shirt: '#f2c6d6', tie: '#1a2140', pants: '#1a2140', shoes: '#111111' },
    special: { name: 'Gemelo rojo', color: '#ff4060', core: '#ffe0e6', speed: 4.4, dmg: 11 },
    alter: { name: 'CUÉLLAR', colors: { jacket: '#5a3a1e', pants: '#3a2614', tie: '#d9a400' } },
    super: 'castor', superName: 'ATAQUE CASTOR', aura: '#c07a2a',
  },
  {
    id: 'laio', name: 'LAIO', face: 'laio', desc: 'Mirada fría, gatillo fácil',
    stats: { speed: 1.18, power: 0.95, jump: 1.1, health: 95 },
    build: { w: 0.94, h: 1.04 }, tie: 'long',
    colors: { skin: '#e0b090', jacket: '#22305e', shirt: '#e0e6f0', tie: '#c41e2a', pants: '#22305e', shoes: '#0d0d0d' },
    special: { name: 'Balazo', color: '#ffe066', core: '#ffffff', speed: 6.0, dmg: 9 },
    super: 'metralletas', superName: 'METRALLETAS', aura: '#ffcc00',
  },
  {
    id: 'david', name: 'DAVID', face: 'david', desc: 'Chulería en traje gris',
    stats: { speed: 1.08, power: 1.0, jump: 1.02, health: 100 },
    build: { w: 1.0, h: 1.06 }, tie: 'none',
    colors: { skin: '#d8a27e', jacket: '#7d8088', shirt: '#1c1c1c', tie: '#1c1c1c', pants: '#74777f', shoes: '#141414' },
    special: { name: 'Colilla', color: '#ff7a3d', core: '#fff0c0', speed: 4.6, dmg: 11 },
    super: 'malote', superName: 'COMBO DEL MALOTE', aura: '#ff5a1a',
  },
  {
    id: 'eduardo', name: 'EDUARDO', face: 'eduardo', faceWin: 'eduardo2', desc: 'Calvo, gafas y birra en mano',
    stats: { speed: 0.92, power: 1.15, jump: 0.95, health: 112 },
    build: { w: 1.02, h: 1.08 }, tie: 'long',
    colors: { skin: '#e6b594', jacket: '#2a4fb0', shirt: '#ffffff', tie: '#9ec3e6', pants: '#2a4fb0', shoes: '#111111' },
    special: { name: 'Chapa', color: '#e0c060', core: '#fff6d0', speed: 4.0, dmg: 12 },
    super: 'birras', superName: 'LLUVIA DE BIRRAS', aura: '#ffb000',
  },
  {
    id: 'elias', name: 'ELÍAS', face: 'elias', desc: 'Gafas de sol y siempre un piti',
    stats: { speed: 1.1, power: 1.0, jump: 1.05, health: 96 },
    build: { w: 0.95, h: 1.04 }, tie: 'long',
    colors: { skin: '#c99470', jacket: '#18213d', shirt: '#ffffff', tie: '#1f5fe0', pants: '#18213d', shoes: '#6a3a1a' },
    special: { name: 'Calada', color: '#cfcfcf', core: '#ffffff', speed: 4.0, dmg: 10 },
    super: 'cigarro', superName: 'EL ÚLTIMO PITI', aura: '#bdbdbd',
  },
  {
    id: 'oscar', name: 'ÓSCAR', face: 'oscar', desc: 'Camisa roja y energía infinita',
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
];

// ---------- Segunda ropa ("CALLE") de cada luchador ----------
// style: 'suit' (traje) | 'tshirt' (camiseta) | 'hoodie' (sudadera) | 'chandal' | 'stripes' (camiseta a rayas)
// jacket = color principal de la prenda de arriba, stripe = rayas / detalles
const STREET_OUTFITS = {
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
  // se desbloquean ganando combates
  { id: 'topxic',   name: 'EL TOPXIC',           place: 'Puerta del pub' },
  { id: 'bolsa',    name: 'LA BOLSA',            place: 'Bar estilo Nueva York' },
  { id: 'sagrada',  name: 'SAGRADA FAMÍLIA',     place: 'El parque de enfrente' },
  { id: 'cine',     name: 'CINES DIAGONAL',      place: 'Avinguda Diagonal' },
  { id: 'espanyol', name: 'EL CAMPO',            place: 'Estadio perico' },
  { id: 'barceloneta', name: 'PLAYA DE LA BARCELONETA', place: 'Arena, mar y chiringuito' },
  { id: 'montjuic',   name: 'MONTJUÏC',           place: 'En lo alto de la montaña' },
  { id: 'ramblas',    name: 'LAS RAMBLAS',        place: 'Quioscos y plátanos' },
  { id: 'gotic',      name: 'BARRI GÒTIC',        place: 'Callejón de piedra' },
  { id: 'gracia',     name: 'PASSEIG DE GRÀCIA',  place: 'Modernismo y taxis' },
];
while (STAGES.length < 20) STAGES.push({ id: 'tbd' + STAGES.length, name: '???', place: 'Próximamente', tbd: true });

// ---------- Rig de caras (estilo recortable: boca y ojos que se mueven) ----------
// Posiciones en el recorte de la foto (0..1): ojos [x,y], boca [x,y], mw = ancho de la boca.
// shades = lleva gafas de sol en la foto (no parpadea).
const FACE_RIG = {
  nacho:    { eyes: [[0.31, 0.43], [0.64, 0.43]], mouth: [0.47, 0.72], mw: 0.22, shades: true },
  nacho2:   { eyes: [[0.36, 0.40], [0.58, 0.38]], mouth: [0.30, 0.71], mw: 0.16, noJaw: true },
  javi:     { eyes: [[0.42, 0.50], [0.66, 0.50]], mouth: [0.56, 0.71], mw: 0.20 },
  alex:     { eyes: [[0.30, 0.50], [0.57, 0.49]], mouth: [0.48, 0.76], mw: 0.20 },
  victor:   { eyes: [[0.28, 0.49], [0.53, 0.48]], mouth: [0.41, 0.76], mw: 0.20 },
  marc:     { eyes: [[0.31, 0.45], [0.59, 0.45]], mouth: [0.47, 0.72], mw: 0.24 },
  lacoma:   { eyes: [[0.29, 0.38], [0.60, 0.40]], mouth: [0.46, 0.71], mw: 0.22 },
  laio:     { eyes: [[0.30, 0.48], [0.54, 0.45]], mouth: [0.42, 0.70], mw: 0.18 },
  david:    { eyes: [[0.28, 0.43], [0.54, 0.43]], mouth: [0.42, 0.68], mw: 0.20 },
  eduardo:  { eyes: [[0.36, 0.41], [0.61, 0.42]], mouth: [0.49, 0.64], mw: 0.18, glasses: true },
  eduardo2: { eyes: [[0.33, 0.36], [0.62, 0.36]], mouth: [0.43, 0.66], mw: 0.20, glasses: true },
  elias:    { eyes: [[0.21, 0.54], [0.50, 0.54]], mouth: [0.41, 0.78], mw: 0.18, shades: true },
  oscar:    { eyes: [[0.29, 0.50], [0.56, 0.47]], mouth: [0.44, 0.73], mw: 0.20 },
};
const FACE_RIG_DEFAULT = { eyes: [[0.36, 0.44], [0.62, 0.44]], mouth: [0.48, 0.72], mw: 0.2 };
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
