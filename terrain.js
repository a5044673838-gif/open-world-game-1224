// Terrain: biomes, water tests, road distance, scattered decor and the
// pre-rendered ground layer (biome fields, lake, sea, roads, bridge, plaza).
import { WORLD, LAKE, BRIDGE, ROADS, LANDMARKS, makeRng } from './world-data.js';

const SEA = { x: 480, y: 2820, rx: 1250, ry: 560 };

function inEllipse(x, y, e, grow = 0) {
  const dx = (x - e.x) / (e.rx + grow);
  const dy = (y - e.y) / (e.ry + grow);
  return dx * dx + dy * dy < 1;
}

export function isWater(x, y) {
  if (inEllipse(x, y, LAKE)) {
    // the plank bridge is walkable/drivable ground over the lake
    if (x >= BRIDGE.x0 && x <= BRIDGE.x1 && Math.abs(y - BRIDGE.y) < BRIDGE.half) return false;
    return true;
  }
  return inEllipse(x, y, SEA);
}

export function onBridge(x, y) {
  return x >= BRIDGE.x0 - 40 && x <= BRIDGE.x1 + 40 && Math.abs(y - BRIDGE.y) < BRIDGE.half + 8
    && inEllipse(x, y, LAKE, 160);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t, cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

export function roadDistance(x, y) {
  let best = 1e9;
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const d = distToSegment(x, y, road[i][0], road[i][1], road[i + 1][0], road[i + 1][1]);
      if (d < best) best = d;
    }
  }
  return best;
}

export function biomeAt(x, y) {
  if (inEllipse(x, y, LAKE)) return 'lake';
  if (inEllipse(x, y, SEA)) return 'sea';
  const wob = Math.sin(x / 260) * 60 + Math.cos(y / 310) * 50;
  if (x > 2320 + wob && y < 980 - wob * 0.4) return 'snow';
  if (x > 2220 + wob && y > 1620 + wob * 0.5) return 'desert';
  if (x < 1180 + wob && y < 1080 + wob * 0.5) return 'forest';
  if (inEllipse(x, y, LAKE, 70)) return 'shore';
  if (inEllipse(x, y, SEA, 80)) return 'beach';
  if (Math.hypot(x - 1450, y - 1520) < 430) return 'village';
  return 'meadow';
}

const BIOME_COLORS = {
  meadow: ['#7ec850', '#74bd47', '#88d45c'],
  village: ['#8fd45e', '#84c955', '#99dd6c'],
  forest: ['#4f9e57', '#478f4e', '#58aa60'],
  snow: ['#eef4fb', '#e2edf8', '#f7fbff'],
  desert: ['#ecc97e', '#e4bd6c', '#f4d68f'],
  shore: ['#e8d391', '#dfc87f', '#f0dd9e'],
  beach: ['#f2dd9e', '#ecd28c', '#f8e8b2'],
  lake: ['#3f9fd8'],
  sea: ['#2f8fc9'],
};

// Houses: village ring, market row, harbor cottages, pinewood cabins.
export const HOUSES = [
  { x: 1280, y: 1420, w: 120, h: 92, roof: '#c0503c', wall: '#f6ead2' },
  { x: 1620, y: 1400, w: 120, h: 92, roof: '#3e6e9e', wall: '#f2e6cc' },
  { x: 1260, y: 1640, w: 110, h: 86, roof: '#7a4a9e', wall: '#f6ead2' },
  { x: 1700, y: 1560, w: 110, h: 86, roof: '#c98a3d', wall: '#efe0c2' },
  { x: 1360, y: 1300, w: 104, h: 82, roof: '#4a8a5e', wall: '#f6ead2' },
  { x: 1560, y: 1290, w: 104, h: 82, roof: '#c0503c', wall: '#f2e6cc' },
  { x: 1180, y: 1540, w: 100, h: 80, roof: '#3e6e9e', wall: '#efe0c2' },
  { x: 1760, y: 1720, w: 108, h: 84, roof: '#b84a6e', wall: '#f6ead2' },
  { x: 660, y: 2060, w: 104, h: 82, roof: '#31597e', wall: '#eef0e2' },
  { x: 920, y: 2080, w: 100, h: 80, roof: '#c0503c', wall: '#f6ead2' },
  { x: 880, y: 2260, w: 96, h: 76, roof: '#4a8a5e', wall: '#efe0c2' },
  { x: 470, y: 480, w: 96, h: 76, roof: '#6a4a2f', wall: '#d9c39a' },
  { x: 640, y: 520, w: 92, h: 74, roof: '#54402a', wall: '#d9c39a' },
  { x: 1010, y: 1180, w: 96, h: 76, roof: '#c98a3d', wall: '#f6ead2' },
  { x: 2720, y: 700, w: 96, h: 76, roof: '#5a4a9e', wall: '#e8ecf6' },
];

export const STALLS = [
  { x: 1520, y: 1740, color: '#d94f4f' }, { x: 1680, y: 1740, color: '#3e8ac9' },
  { x: 1600, y: 1820, color: '#e8a83d' }, { x: 1440, y: 1820, color: '#4a9e6e' },
  { x: 1760, y: 1820, color: '#9e4a8a' },
];

function nearLandmark(x, y, r) {
  return LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < r);
}

// Scatter trees, rocks, flowers, lamps and collectibles with a fixed seed.
export function scatterDecor() {
  const rng = makeRng(20261224);
  const trees = [], rocks = [], flowers = [], tufts = [], lamps = [];
  const colliders = [];
  for (const h of HOUSES) colliders.push({ x: h.x, y: h.y + 6, r: Math.max(h.w, h.h) * 0.52 });
  for (const s of STALLS) colliders.push({ x: s.x, y: s.y, r: 44 });
  for (const l of LANDMARKS) {
    if (l.id !== 'market' && l.id !== 'village') colliders.push({ x: l.x, y: l.y, r: 58 });
  }

  let guard = 0;
  while (trees.length < 640 && guard++ < 9000) {
    const x = 60 + rng() * (WORLD.w - 120);
    const y = 60 + rng() * (WORLD.h - 120);
    const b = biomeAt(x, y);
    if (b === 'lake' || b === 'sea' || b === 'village' || b === 'beach' || b === 'shore') continue;
    const density = b === 'forest' ? 0.96 : b === 'meadow' ? 0.34 : b === 'snow' ? 0.4 : 0.16;
    if (rng() > density) continue;
    if (roadDistance(x, y) < 78 || nearLandmark(x, y, 150)) continue;
    if (HOUSES.some((h) => Math.hypot(x - h.x, y - h.y) < 120)) continue;
    const kind = b === 'forest' || b === 'snow' ? 'pine'
      : b === 'desert' ? (rng() < 0.45 ? 'cactus' : 'palm') : 'round';
    const s = 0.8 + rng() * 0.55;
    trees.push({ x, y, kind, s, hue: rng() });
    colliders.push({ x, y: y + 4, r: 15 * s });
  }
  guard = 0;
  while (rocks.length < 170 && guard++ < 4000) {
    const x = 50 + rng() * (WORLD.w - 100);
    const y = 50 + rng() * (WORLD.h - 100);
    const b = biomeAt(x, y);
    if (b === 'lake' || b === 'sea' || roadDistance(x, y) < 60 || nearLandmark(x, y, 110)) continue;
    rocks.push({ x, y, s: 0.6 + rng() * 1.1, seed: rng() });
    colliders.push({ x, y, r: 16 });
  }
  for (let i = 0; i < 900; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    const b = biomeAt(x, y);
    if (b === 'lake' || b === 'sea' || b === 'snow' || b === 'desert') continue;
    flowers.push({ x, y, c: ['#ff7eb0', '#ffd84d', '#ffffff', '#c99aff', '#ff9a5c'][i % 5] });
  }
  for (let i = 0; i < 1100; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    const b = biomeAt(x, y);
    if (b === 'lake' || b === 'sea') continue;
    tufts.push({ x, y, snow: b === 'snow', sand: b === 'desert' || b === 'beach' });
  }
  // Lamps flank the roads near every landmark so night routes glow.
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.floor(len / 300);
      for (let k = 1; k <= steps; k++) {
        const t = k / (steps + 1);
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
        if (!isWater(x, y)) lamps.push({ x: x + 52, y: y - 30 });
      }
    }
  }

  // Star shards hide off-road; coins sprinkle along the routes.
  const shards = [], coins = [];
  guard = 0;
  while (shards.length < 24 && guard++ < 3000) {
    const x = 120 + rng() * (WORLD.w - 240);
    const y = 120 + rng() * (WORLD.h - 240);
    if (isWater(x, y) || roadDistance(x, y) < 110) continue;
    shards.push({ x, y, taken: false });
  }
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length && coins.length < 42; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      for (let d = 140; d < len; d += 260) {
        if (coins.length >= 42) break;
        const t = d / len;
        const x = ax + (bx - ax) * t + (rng() - 0.5) * 70;
        const y = ay + (by - ay) * t + (rng() - 0.5) * 70;
        if (!isWater(x, y)) coins.push({ x, y, taken: false });
      }
    }
  }
  return { trees, rocks, flowers, tufts, lamps, colliders, shards, coins };
}

// Paint the static ground once at full world size; the camera blits a window.
export function renderGround(decor) {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d');
  const rng = makeRng(777);
  const cell = 34;
  for (let y = 0; y < WORLD.h; y += cell) {
    for (let x = 0; x < WORLD.w; x += cell) {
      const b = biomeAt(x + cell / 2, y + cell / 2);
      const cols = BIOME_COLORS[b];
      g.fillStyle = cols[Math.floor(rng() * cols.length)];
      g.fillRect(x - 1, y - 1, cell + 2, cell + 2);
    }
  }
  // soft meadow patches and farm fields near the village
  for (let i = 0; i < 260; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    const b = biomeAt(x, y);
    if (b === 'lake' || b === 'sea') continue;
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.beginPath();
    g.ellipse(x, y, 60 + rng() * 130, 34 + rng() * 70, rng() * 3, 0, 7);
    g.fill();
  }
  const fields = [[1050, 1700, '#d9b84a'], [1900, 1350, '#a8c94e'], [1150, 900, '#c9d94e'],
    [2050, 1950, '#d9a84a'], [700, 1450, '#b8d95e']];
  for (const [fx, fy, col] of fields) {
    g.save();
    g.translate(fx, fy); g.rotate(0.12);
    g.fillStyle = col;
    g.fillRect(-150, -95, 300, 190);
    g.strokeStyle = 'rgba(90,70,20,0.35)'; g.lineWidth = 3;
    for (let i = -140; i < 150; i += 28) {
      g.beginPath(); g.moveTo(i, -95); g.lineTo(i, 95); g.stroke();
    }
    g.restore();
  }
  // water bodies with a pale foam rim
  for (const e of [LAKE, SEA]) {
    g.fillStyle = '#bfe8f7';
    g.beginPath(); g.ellipse(e.x, e.y, e.rx + 16, e.ry + 16, 0, 0, 7); g.fill();
    const grad = g.createRadialGradient(e.x, e.y - 60, 60, e.x, e.y, e.rx);
    grad.addColorStop(0, '#55b6e8'); grad.addColorStop(1, '#2b84c4');
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 130; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 0.92;
      const x = e.x + Math.cos(a) * e.rx * r, y = e.y + Math.sin(a) * e.ry * r;
      g.fillRect(x, y, 16 + rng() * 26, 3);
    }
  }
  // roads: dark edge, sandy body, pale centre dashes
  const strokeRoad = (width, style, dash) => {
    g.lineWidth = width; g.strokeStyle = style;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.setLineDash(dash || []);
    for (const road of ROADS) {
      g.beginPath();
      road.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    g.setLineDash([]);
  };
  strokeRoad(58, 'rgba(146,110,64,0.85)');
  strokeRoad(48, '#e6cf9a');
  strokeRoad(40, '#eed9a8');
  // village plaza + market square paving
  for (const [px, py, r] of [[1450, 1520, 150], [1600, 1660, 170]]) {
    g.fillStyle = '#dcc9a0';
    g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(146,110,64,0.5)'; g.lineWidth = 4;
    for (const rr of [r * 0.45, r * 0.75, r]) {
      g.beginPath(); g.arc(px, py, rr, 0, 7); g.stroke();
    }
  }
  // the great plank bridge over Mirror Lake
  g.fillStyle = '#8a5f36';
  g.fillRect(BRIDGE.x0 - 30, BRIDGE.y - BRIDGE.half - 6, BRIDGE.x1 - BRIDGE.x0 + 60, BRIDGE.half * 2 + 12);
  for (let x = BRIDGE.x0 - 24; x < BRIDGE.x1 + 24; x += 34) {
    g.fillStyle = (x / 34) % 2 ? '#a9763f' : '#9c6c39';
    g.fillRect(x, BRIDGE.y - BRIDGE.half, 30, BRIDGE.half * 2);
    g.fillStyle = 'rgba(70,45,20,0.55)';
    g.fillRect(x + 29, BRIDGE.y - BRIDGE.half, 3, BRIDGE.half * 2);
  }
  // wheel ruts down the middle of the causeway
  g.fillStyle = 'rgba(90,60,30,0.35)';
  g.fillRect(BRIDGE.x0 - 24, BRIDGE.y - 26, BRIDGE.x1 - BRIDGE.x0 + 48, 7);
  g.fillRect(BRIDGE.x0 - 24, BRIDGE.y + 19, BRIDGE.x1 - BRIDGE.x0 + 48, 7);
  g.fillStyle = '#6e4a26';
  g.fillRect(BRIDGE.x0 - 30, BRIDGE.y - BRIDGE.half - 10, BRIDGE.x1 - BRIDGE.x0 + 60, 12);
  g.fillRect(BRIDGE.x0 - 30, BRIDGE.y + BRIDGE.half - 2, BRIDGE.x1 - BRIDGE.x0 + 60, 12);
  // flowers and grass tufts baked in
  for (const f of decor.flowers) {
    g.fillStyle = f.c;
    g.beginPath(); g.arc(f.x, f.y, 4.5, 0, 7); g.fill();
    g.fillStyle = '#fff6c9';
    g.beginPath(); g.arc(f.x, f.y, 1.8, 0, 7); g.fill();
  }
  g.lineWidth = 2.4;
  for (const t of decor.tufts) {
    g.strokeStyle = t.snow ? 'rgba(150,180,210,0.7)' : t.sand ? 'rgba(170,140,70,0.7)' : 'rgba(46,120,52,0.55)';
    g.beginPath();
    g.moveTo(t.x - 5, t.y); g.lineTo(t.x - 7, t.y - 9);
    g.moveTo(t.x, t.y); g.lineTo(t.x, t.y - 12);
    g.moveTo(t.x + 5, t.y); g.lineTo(t.x + 7, t.y - 9);
    g.stroke();
  }
  return c;
}
