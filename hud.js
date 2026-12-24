// HUD: quest panel, stats, minimap with dashed route, full-map overlay,
// area banners, dialogue box, title screen and the festival win panel.
import { WORLD, LANDMARKS } from './world-data.js';
import { currentQuest, questTarget, routePoints, questDistance, beaconsLit } from './quests.js';

function panel(g, x, y, w, h, r = 16) {
  g.fillStyle = 'rgba(22,30,48,0.82)';
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.strokeStyle = 'rgba(255,216,120,0.85)'; g.lineWidth = 2.4;
  g.stroke();
}

function text(g, str, x, y, size, color = '#fff6e0', align = 'left', weight = 700) {
  g.font = `${weight} ${size}px system-ui, sans-serif`;
  g.fillStyle = color;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function drawQuestPanel(g, state, player) {
  const q = currentQuest(state);
  const lit = beaconsLit(state);
  panel(g, 18, 16, 530, 126);
  text(g, state.done ? 'LANTERN FESTIVAL' : `TASK ${Math.min(state.stage + 1, 6)} OF 6 · BEACONS ${lit}/5`,
    38, 40, 17, '#ffd878');
  text(g, state.done ? 'The vale glows again!' : q.title, 38, 70, 24);
  const dist = questDistance(state, player);
  text(g, state.done ? 'Free roam: shards, coins and roads await.'
    : `${q.hint}`, 38, 98, 15, '#cfe0f2', 'left', 500);
  if (!state.done) {
    // distance chip
    g.fillStyle = '#ffd84d';
    g.beginPath(); g.roundRect(448, 52, 86, 34, 17); g.fill();
    text(g, `${dist} paces`, 491, 70, 16, '#4a3600', 'center', 800);
  }
  // beacon pips
  for (let i = 0; i < 5; i++) {
    const x = 52 + i * 34, y = 124;
    g.fillStyle = i < lit ? '#ffb84d' : 'rgba(255,255,255,0.22)';
    g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    if (i < lit) {
      g.fillStyle = '#fff3b0';
      g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    }
  }
}

export function drawStats(g, view, state, player, clockLabel) {
  panel(g, view.w - 330, 16, 312, 64);
  // shard icon
  g.fillStyle = '#aee6ff'; g.strokeStyle = '#3e8ac9'; g.lineWidth = 2;
  g.beginPath();
  g.moveTo(view.w - 296, 28); g.lineTo(view.w - 287, 48);
  g.lineTo(view.w - 296, 68); g.lineTo(view.w - 305, 48);
  g.closePath(); g.fill(); g.stroke();
  text(g, `${state.shards}/24`, view.w - 278, 49, 21);
  g.fillStyle = '#ffd84d'; g.strokeStyle = '#b8860b';
  g.beginPath(); g.arc(view.w - 218, 48, 13, 0, 7); g.fill(); g.stroke();
  text(g, `${state.coins}`, view.w - 198, 49, 21);
  text(g, clockLabel, view.w - 36, 49, 18, '#ffe9b0', 'right');
  // stamina bar under the panel
  if (!player.driving) {
    panel(g, view.w - 330, 88, 312, 30, 15);
    text(g, 'STAMINA', view.w - 314, 104, 13, '#cfe0f2');
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.roundRect(view.w - 226, 96, 192, 15, 8); g.fill();
    g.fillStyle = player.stamina > 0.25 ? '#7ee787' : '#ff9a5c';
    g.beginPath();
    g.roundRect(view.w - 226, 96, Math.max(10, 192 * player.stamina), 15, 8);
    g.fill();
  } else {
    panel(g, view.w - 330, 88, 312, 30, 15);
    text(g, 'DRIVING THE BRASS BUGGY · E to hop out', view.w - 174, 104, 14.5, '#ffe9b0', 'center');
  }
}

// Label offsets keep close neighbours (Village/Market, Harbor/Lighthouse)
// from colliding on the small minimap.
const LABEL_OFFSET = {
  village: [-10, -34], market: [14, 27], harbor: [26, -34], lighthouse: [16, 27],
  windmill: [0, -34], waterfall: [0, -34], observatory: [0, -34],
  pinewood: [0, -34], ruins: [0, -34], oasis: [0, -34],
};

function drawLandmarkDot(g, l, x, y, scale, withLabel) {
  g.fillStyle = '#fff6e0';
  g.strokeStyle = '#8a5f00'; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y, 7 * scale, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c0503c';
  g.beginPath(); g.arc(x, y, 3.4 * scale, 0, 7); g.fill();
  if (withLabel) {
    const [ox, oy] = LABEL_OFFSET[l.id] || [0, -34];
    const lx = x + ox * scale, ly = y + oy * scale;
    g.font = `800 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    const w = g.measureText(l.short).width + 12;
    g.fillStyle = 'rgba(22,30,48,0.78)';
    g.beginPath();
    g.roundRect(lx - w / 2, ly - 11 * scale, w, 22 * scale, 11 * scale);
    g.fill();
    text(g, l.short, lx, ly, 15 * scale, '#fff6e0', 'center', 800);
  }
}

// Shared map painter for the minimap and the full-screen map.
export function drawMapInto(g, ground, rect, state, player, time, big) {
  const sx = rect.w / WORLD.w, sy = rect.h / WORLD.h;
  const px = (wx) => rect.x + wx * sx;
  const py = (wy) => rect.y + wy * sy;
  g.save();
  g.beginPath(); g.roundRect(rect.x, rect.y, rect.w, rect.h, 14); g.clip();
  g.drawImage(ground, rect.x, rect.y, rect.w, rect.h);
  // dashed gold route to the objective
  const pts = routePoints(state, player);
  g.strokeStyle = '#ffcf3d'; g.lineWidth = big ? 5 : 3.6;
  g.setLineDash([10, 8]);
  g.lineDashOffset = -time * 26;
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(px(p.x), py(p.y)) : g.moveTo(px(p.x), py(p.y))));
  g.stroke();
  g.setLineDash([]);
  // landmarks
  for (const l of LANDMARKS) {
    drawLandmarkDot(g, l, px(l.x), py(l.y), big ? 1.25 : 0.95, true);
  }
  // objective star, pulsing
  if (!state.done) {
    const t = questTarget(state);
    const r = (big ? 17 : 13) + Math.sin(time * 4) * 3;
    g.fillStyle = '#ffd84d'; g.strokeStyle = '#8a5f00'; g.lineWidth = 2.6;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.48 : r;
      const x = px(t.x) + Math.cos(a) * rr, y = py(t.y) + Math.sin(a) * rr;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.closePath(); g.fill(); g.stroke();
  }
  // player arrow
  const ax = px(player.x), ay = py(player.y);
  const ang = player.driving ? player.buggyAngle : Math.atan2(player.faceY, player.faceX);
  g.save(); g.translate(ax, ay); g.rotate(ang);
  g.fillStyle = '#2f9e8a'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(15, 0); g.lineTo(-10, -9); g.lineTo(-5, 0); g.lineTo(-10, 9);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
  g.restore();
  g.strokeStyle = 'rgba(255,216,120,0.9)'; g.lineWidth = 2.6;
  g.beginPath(); g.roundRect(rect.x, rect.y, rect.w, rect.h, 14); g.stroke();
}

export function drawMinimap(g, view, ground, state, player, time) {
  const rect = { x: view.w - 366, y: view.h - 306, w: 348, h: 266 };
  panel(g, rect.x - 10, rect.y - 38, rect.w + 20, rect.h + 48, 18);
  text(g, 'MAP OF LANTERN VALE · M for full map', rect.x + rect.w / 2, rect.y - 18, 15.5, '#ffd878', 'center', 800);
  drawMapInto(g, ground, rect, state, player, time, false);
}

export function drawFullMap(g, view, ground, state, player, time) {
  g.fillStyle = 'rgba(14,20,36,0.9)';
  g.fillRect(0, 0, view.w, view.h);
  const rect = { x: 90, y: 80, w: view.w - 180, h: view.h - 186 };
  panel(g, rect.x - 16, rect.y - 56, rect.w + 32, rect.h + 96, 20);
  text(g, 'LANTERN VALE — the whole open world', view.w / 2, rect.y - 32, 27, '#ffd878', 'center', 800);
  drawMapInto(g, ground, rect, state, player, time, true);
  const q = currentQuest(state);
  text(g, state.done
    ? 'All five beacons lit. Press M to keep exploring on foot or by buggy.'
    : `Route: ${q.title} · ${questDistance(state, player)} paces · cross the vale on foot or by buggy · M to close`,
    view.w / 2, rect.y + rect.h + 24, 18.5, '#fff6e0', 'center');
}

export function drawBanner(g, view, banner) {
  if (!banner || banner.alpha <= 0) return;
  g.save();
  g.globalAlpha = Math.min(1, banner.alpha);
  panel(g, view.w / 2 - 260, 148, 520, 74, 18);
  text(g, banner.title, view.w / 2, 176, 30, '#ffd878', 'center', 800);
  text(g, banner.sub, view.w / 2, 204, 16.5, '#cfe0f2', 'center', 600);
  g.restore();
}

export function drawControlsBar(g, view) {
  panel(g, 18, view.h - 58, 640, 42, 14);
  text(g, 'WASD / arrows move · Shift sprint · E talk / drive / light · Space hop · M map · click to walk there',
    34, view.h - 36, 15.5, '#e8f0fa', 'left', 600);
}

export function drawPrompt(g, view, prompt) {
  if (!prompt) return;
  g.font = '800 19px system-ui, sans-serif';
  const w = g.measureText(prompt).width + 44;
  panel(g, view.w / 2 - w / 2, view.h - 128, w, 46, 23);
  text(g, prompt, view.w / 2, view.h - 104, 19, '#ffe9b0', 'center', 800);
}

export function drawDialogue(g, view, dialogue) {
  if (!dialogue) return;
  panel(g, view.w / 2 - 380, view.h - 196, 760, 104, 18);
  text(g, dialogue.name, view.w / 2 - 348, view.h - 166, 20, '#ffd878');
  // simple word wrap
  const words = dialogue.line.split(' ');
  const lines = [];
  let cur = '';
  g.font = '500 19px system-ui, sans-serif';
  for (const w of words) {
    if (g.measureText(`${cur} ${w}`).width > 690 && cur) { lines.push(cur); cur = w; }
    else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  lines.slice(0, 2).forEach((ln, i) =>
    text(g, ln, view.w / 2 - 348, view.h - 134 + i * 26, 19, '#fff6e0', 'left', 500));
  text(g, 'E ▸', view.w / 2 + 330, view.h - 112, 16, '#ffd878', 'right', 800);
}

export function drawTitle(g, view, time) {
  g.fillStyle = 'rgba(16,24,44,0.58)';
  g.fillRect(0, 0, view.w, view.h);
  panel(g, view.w / 2 - 430, 92, 860, 560, 26);
  text(g, 'LANTERN VALE', view.w / 2, 176, 72, '#ffd878', 'center', 900);
  text(g, 'An open-world courier adventure', view.w / 2, 228, 26, '#cfe0f2', 'center', 600);
  const lines = [
    'Five beacons have gone dark across the vale. You are the lantern courier:',
    'cross meadow, pinewood, lake bridge, snow and desert — on foot or in',
    'the brass buggy — relight every beacon and bring the festival home.',
  ];
  lines.forEach((ln, i) => text(g, ln, view.w / 2, 286 + i * 30, 20, '#fff6e0', 'center', 500));
  const controls = [
    ['WASD / Arrows', 'walk the vale'],
    ['Shift', 'sprint (stamina)'],
    ['E', 'talk · drive the buggy · light a beacon'],
    ['Space', 'hop'],
    ['M', 'full map with your route'],
    ['Mouse click', 'walk to a spot'],
  ];
  controls.forEach(([k, v], i) => {
    const y = 404 + i * 34;
    text(g, k, view.w / 2 - 40, y, 19, '#ffd878', 'right', 800);
    text(g, v, view.w / 2 - 16, y, 19, '#e8f0fa', 'left', 500);
  });
  const pulse = 0.75 + Math.sin(time * 3.4) * 0.25;
  g.save(); g.globalAlpha = pulse;
  text(g, 'Press Enter or click to begin the rounds', view.w / 2, 628, 23, '#7ee787', 'center', 800);
  g.restore();
}

export function drawWin(g, view, state) {
  panel(g, view.w / 2 - 400, 120, 800, 240, 24);
  text(g, 'THE LANTERN FESTIVAL!', view.w / 2, 182, 46, '#ffd878', 'center', 900);
  text(g, 'All five beacons burn over Lantern Vale.', view.w / 2, 232, 23, '#fff6e0', 'center', 600);
  text(g, `Star shards ${state.shards}/24 · Coins ${state.coins} · The vale is yours to roam.`,
    view.w / 2, 272, 20, '#cfe0f2', 'center', 600);
  text(g, 'Keep exploring, or press R to start a fresh day of rounds.',
    view.w / 2, 312, 19, '#7ee787', 'center', 700);
}
