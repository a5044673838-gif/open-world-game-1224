// Lantern Vale — main loop: movement, driving, quests, day cycle,
// particles, camera and the full render pipeline.
import {
  WORLD, LANDMARKS, VILLAGERS, START, BUGGY_HOME, beaconPos, landmark,
} from './world-data.js';
import { scatterDecor, renderGround, isWater, roadDistance, biomeAt } from './terrain.js';
import {
  drawTree, drawRock, drawHouse, drawStall, drawLandmark, drawBeacon,
  drawBuggy, drawLamp, drawShard, drawCoin,
} from './render-world.js';
import { drawPlayer, drawVillager, drawAnimal } from './render-actors.js';
import {
  drawQuestPanel, drawStats, drawMinimap, drawFullMap, drawBanner,
  drawControlsBar, drawPrompt, drawDialogue, drawTitle, drawWin,
} from './hud.js';
import { attachInput, axis, sprinting, wasPressed, clearPresses, mouse } from './input.js';
import { makeQuestState, currentQuest, questTarget, routePoints } from './quests.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';
import { HOUSES, STALLS } from './terrain.js';

const VIEW = { w: 1280, h: 800 };
const ZOOM = 0.95;
const zoom = () => game.zoom || ZOOM;
const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const decor = scatterDecor();
const ground = renderGround(decor);

const quest = makeQuestState();
quest.shards = 0;
quest.coins = 0;

const game = {
  started: false,
  mapOpen: false,
  dialogue: null,
  banner: null,
  timeOfDay: 0.36,
  shotMode: null,
  camOffsetY: 0,
  zoom: ZOOM,
  snapCamera: true,
  quest,
  player: {
    x: START.x, y: START.y, faceX: 0, faceY: 1, moving: false,
    walkPhase: 0, stamina: 1, jump: 0, driving: false, buggyAngle: 0,
  },
  buggy: { x: BUGGY_HOME.x, y: BUGGY_HOME.y, angle: BUGGY_HOME.angle, speed: 0 },
  villagers: VILLAGERS.map((v) => ({
    ...v, x: v.home[0], y: v.home[1], tx: v.home[0], ty: v.home[1],
    timer: Math.random() * 4, walkPhase: 0, moving: false, lineIdx: 0,
  })),
  animals: [],
  particles: [],
  clickTarget: null,
  areaId: null,
  prompt: null,
  winTimer: 0,
};
const player = game.player;
const buggy = game.buggy;

// Animals dotted around their home biomes.
const ANIMAL_SPOTS = [
  ['sheep', 1120, 1280], ['sheep', 1180, 1340], ['sheep', 2050, 1420], ['sheep', 1980, 1500],
  ['deer', 700, 760], ['deer', 820, 640], ['deer', 420, 820],
  ['rabbit', 1300, 1180], ['rabbit', 1760, 1880], ['rabbit', 960, 1420],
  ['duck', 1560, 700], ['duck', 1980, 940], ['duck', 720, 2280],
  ['goat', 2560, 640], ['goat', 2620, 760], ['goat', 2700, 1980],
];
for (const [kind, x, y] of ANIMAL_SPOTS) {
  game.animals.push({
    kind, x, y, homeX: x, homeY: y, tx: x, ty: y,
    timer: Math.random() * 5, walkPhase: 0, moving: false, faceX: 1,
  });
}

const camera = { x: player.x, y: player.y };

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * VIEW.w,
    y: ((e.clientY - r.top) / r.height) * VIEW.h,
  };
}
attachInput(canvas, toLogical);

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) applyShot(shotName, game);

// --- helpers ---------------------------------------------------------------
function darkness() {
  const sun = Math.sin((game.timeOfDay - 0.25) * Math.PI * 2);
  return Math.max(0, Math.min(0.58, 0.55 - sun * 0.85));
}
function clockLabel() {
  const mins = Math.floor(game.timeOfDay * 24 * 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  const phase = game.timeOfDay < 0.28 ? 'Night' : game.timeOfDay < 0.45 ? 'Morning'
    : game.timeOfDay < 0.66 ? 'Afternoon' : game.timeOfDay < 0.8 ? 'Dusk' : 'Night';
  return `${phase} ${hh}:${mm}`;
}

function blocked(x, y, r) {
  if (x < 46 || y < 46 || x > WORLD.w - 46 || y > WORLD.h - 46) return true;
  if (isWater(x, y)) return true;
  for (const c of decor.colliders) {
    const dx = x - c.x, dy = y - c.y;
    if (dx * dx + dy * dy < (r + c.r * 0.72) ** 2) return true;
  }
  return false;
}

function moveActor(a, dx, dy, r) {
  if (!blocked(a.x + dx, a.y, r)) a.x += dx;
  if (!blocked(a.x, a.y + dy, r)) a.y += dy;
}

function burst(x, y, color, n = 16, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    game.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.7 + Math.random() * 0.7, age: 0, color, r: 2.6 + Math.random() * 3.4,
    });
  }
}

// --- interaction -----------------------------------------------------------
function nearestInteractable() {
  const q = currentQuest(quest);
  if (!quest.done && q.beacon !== 'village') {
    const b = beaconPos(q.beacon);
    if (Math.hypot(player.x - b.x, player.y - b.y) < 120 && !player.driving) {
      return { kind: 'beacon', prompt: `E — Light the ${landmark(q.beacon).short} beacon` };
    }
  }
  if (player.driving) return { kind: 'exit', prompt: 'E — Hop out of the buggy' };
  if (Math.hypot(player.x - buggy.x, player.y - buggy.y) < 105) {
    return { kind: 'drive', prompt: 'E — Drive the brass buggy (cross the vale fast!)' };
  }
  for (const v of game.villagers) {
    if (Math.hypot(player.x - v.x, player.y - v.y) < 92) {
      return { kind: 'talk', villager: v, prompt: `E — Talk to ${v.name}` };
    }
  }
  return null;
}

function doInteract() {
  if (game.dialogue) {
    const v = game.dialogue.villager;
    v.lineIdx = (v.lineIdx + 1) % v.lines.length;
    if (v.lineIdx === 0) game.dialogue = null;
    else game.dialogue = { villager: v, name: `${v.name} · ${v.role}`, line: v.lines[v.lineIdx] };
    sfx.talk();
    return;
  }
  const it = nearestInteractable();
  if (!it) return;
  if (it.kind === 'beacon') {
    const q = currentQuest(quest);
    quest.lit.push(q.beacon);
    quest.stage += 1;
    const b = beaconPos(q.beacon);
    burst(b.x, b.y - 70, '#ffd84d', 42, 210);
    burst(b.x, b.y - 70, '#ff8a3d', 26, 150);
    sfx.beacon();
    game.banner = {
      title: `${landmark(q.beacon).name} beacon lit!`,
      sub: quest.stage >= 5 ? 'All five burn — return to Clocktower Village!'
        : `Next: ${currentQuest(quest).title}`,
      alpha: 2.6,
    };
  } else if (it.kind === 'drive') {
    player.driving = true;
    player.x = buggy.x; player.y = buggy.y;
    sfx.engine();
  } else if (it.kind === 'exit') {
    player.driving = false;
    player.x = buggy.x + Math.cos(buggy.angle + Math.PI / 2) * 62;
    player.y = buggy.y + Math.sin(buggy.angle + Math.PI / 2) * 62;
    if (blocked(player.x, player.y, 18)) { player.x = buggy.x - 62; player.y = buggy.y; }
    buggy.speed = 0;
    sfx.door();
  } else if (it.kind === 'talk') {
    const v = it.villager;
    game.dialogue = { villager: v, name: `${v.name} · ${v.role}`, line: v.lines[v.lineIdx] };
    sfx.talk();
  }
}

function resetGame() {
  quest.stage = 0; quest.lit = []; quest.done = false;
  quest.shards = 0; quest.coins = 0;
  for (const s of decor.shards) s.taken = false;
  for (const c of decor.coins) c.taken = false;
  player.x = START.x; player.y = START.y; player.driving = false;
  buggy.x = BUGGY_HOME.x; buggy.y = BUGGY_HOME.y; buggy.angle = BUGGY_HOME.angle;
  game.timeOfDay = 0.36;
  game.banner = { title: 'A new day of rounds', sub: 'Five beacons await their courier', alpha: 2.4 };
}

// --- update ----------------------------------------------------------------
function update(dt, time) {
  if (!game.started) {
    if (wasPressed('Enter') || mouse.clicked) game.started = true;
    mouse.clicked = false;
    clearPresses();
    return;
  }
  if (wasPressed('KeyM')) game.mapOpen = !game.mapOpen;
  if (wasPressed('KeyR') && quest.done) resetGame();
  if (game.mapOpen) { clearPresses(); mouse.clicked = false; return; }

  if (!game.shotMode) game.timeOfDay = (game.timeOfDay + dt / 420) % 1;

  const ax = axis();
  const hasKeys = ax.x !== 0 || ax.y !== 0;
  if (hasKeys) game.clickTarget = null;
  if (mouse.clicked && !game.dialogue) {
    game.clickTarget = {
      x: camera.x + (mouse.clickX - VIEW.w / 2) / zoom(),
      y: camera.y + (mouse.clickY - VIEW.h / 2) / zoom(),
    };
  }
  mouse.clicked = false;

  if (wasPressed('KeyE')) doInteract();
  if (wasPressed('Space') && !player.driving && player.jump <= 0 && !game.dialogue) {
    player.jump = 0.001;
    sfx.jump();
  }
  if (player.jump > 0) {
    player.jump += dt * 2.4;
    if (player.jump >= 1) player.jump = 0;
  }

  // movement vector from keys or click-to-walk
  let mx = ax.x, my = ax.y;
  if (!hasKeys && game.clickTarget && !game.dialogue) {
    const dx = game.clickTarget.x - player.x;
    const dy = game.clickTarget.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 16) game.clickTarget = null;
    else { mx = dx / d; my = dy / d; }
  }
  const wantsMove = (mx !== 0 || my !== 0) && !game.dialogue;

  if (player.driving) {
    const onRoad = roadDistance(buggy.x, buggy.y) < 42;
    const topSpeed = onRoad ? 470 : 320;
    if (wantsMove) {
      const targetAngle = Math.atan2(my, mx);
      let diff = targetAngle - buggy.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      buggy.angle += Math.max(-3.4 * dt, Math.min(3.4 * dt, diff));
      buggy.speed = Math.min(topSpeed, buggy.speed + 560 * dt);
    } else {
      buggy.speed = Math.max(0, buggy.speed - 640 * dt);
    }
    const vx = Math.cos(buggy.angle) * buggy.speed * dt;
    const vy = Math.sin(buggy.angle) * buggy.speed * dt;
    const ox = buggy.x, oy = buggy.y;
    moveActor(buggy, vx, vy, 30);
    if (Math.hypot(buggy.x - ox, buggy.y - oy) < Math.hypot(vx, vy) * 0.4) {
      buggy.speed *= 0.35; // bumped into something
    }
    player.x = buggy.x; player.y = buggy.y;
    player.buggyAngle = buggy.angle;
    player.faceX = Math.cos(buggy.angle); player.faceY = Math.sin(buggy.angle);
    player.moving = buggy.speed > 24;
    if (buggy.speed > 160 && Math.random() < 0.55) {
      game.particles.push({
        x: buggy.x - Math.cos(buggy.angle) * 46, y: buggy.y - Math.sin(buggy.angle) * 46 + 14,
        vx: -Math.cos(buggy.angle) * 40 + (Math.random() - 0.5) * 40,
        vy: -24 - Math.random() * 26,
        life: 0.65, age: 0, color: 'rgba(226,205,160,0.8)', r: 5 + Math.random() * 6,
      });
    }
  } else {
    const sprint = sprinting() && player.stamina > 0.02 && wantsMove;
    const speed = sprint ? 372 : 238;
    if (sprint) player.stamina = Math.max(0, player.stamina - dt * 0.24);
    else player.stamina = Math.min(1, player.stamina + dt * 0.16);
    player.moving = wantsMove;
    if (wantsMove) {
      player.faceX = mx; player.faceY = my;
      player.walkPhase += dt * (sprint ? 13 : 9.5);
      moveActor(player, mx * speed * dt, my * speed * dt, 17);
      if (sprint && Math.random() < 0.3) {
        game.particles.push({
          x: player.x, y: player.y + 20, vx: -mx * 30, vy: -14,
          life: 0.45, age: 0, color: 'rgba(226,205,160,0.75)', r: 4,
        });
      }
    }
  }

  // collectibles
  for (const s of decor.shards) {
    if (!s.taken && Math.hypot(player.x - s.x, player.y - s.y) < 46) {
      s.taken = true; quest.shards += 1;
      burst(s.x, s.y - 22, '#aee6ff', 18, 120);
      sfx.shard();
    }
  }
  for (const c of decor.coins) {
    if (!c.taken && Math.hypot(player.x - c.x, player.y - c.y) < 42) {
      c.taken = true; quest.coins += 1;
      burst(c.x, c.y - 12, '#ffd84d', 10, 90);
      sfx.coin();
    }
  }

  // villagers stroll around home; animals graze and wander
  // (frozen in ?shot= scenes so screenshots are reproducible)
  for (const v of game.shotMode ? [] : game.villagers) {
    v.timer -= dt;
    const d = Math.hypot(v.tx - v.x, v.ty - v.y);
    if (v.timer <= 0 || d < 8) {
      v.timer = 2.5 + Math.random() * 4;
      v.tx = v.home[0] + (Math.random() - 0.5) * 230;
      v.ty = v.home[1] + (Math.random() - 0.5) * 170;
      if (isWater(v.tx, v.ty)) { v.tx = v.home[0]; v.ty = v.home[1]; }
    }
    v.moving = d >= 8 && !(game.dialogue && game.dialogue.villager === v);
    if (v.moving) {
      v.walkPhase += dt * 8;
      moveActor(v, ((v.tx - v.x) / d) * 62 * dt, ((v.ty - v.y) / d) * 62 * dt, 15);
    }
  }
  for (const a of game.shotMode ? [] : game.animals) {
    a.timer -= dt;
    const d = Math.hypot(a.tx - a.x, a.ty - a.y);
    if (a.timer <= 0 || d < 10) {
      a.timer = 2 + Math.random() * 5;
      a.tx = a.homeX + (Math.random() - 0.5) * 320;
      a.ty = a.homeY + (Math.random() - 0.5) * 240;
      const wet = isWater(a.tx, a.ty);
      if (a.kind === 'duck' ? !wet && biomeAt(a.tx, a.ty) !== 'lake' : wet) {
        a.tx = a.homeX; a.ty = a.homeY;
      }
    }
    a.moving = d >= 10;
    if (a.moving) {
      a.walkPhase += dt * 7;
      a.faceX = a.tx >= a.x ? 1 : -1;
      const sp = a.kind === 'deer' ? 96 : a.kind === 'rabbit' ? 110 : 52;
      if (a.kind === 'duck') { a.x += ((a.tx - a.x) / d) * sp * dt; a.y += ((a.ty - a.y) / d) * sp * dt; }
      else moveActor(a, ((a.tx - a.x) / d) * sp * dt, ((a.ty - a.y) / d) * sp * dt, 14);
    }
  }

  // area banner when entering a landmark's neighbourhood
  let near = null;
  for (const l of LANDMARKS) {
    if (Math.hypot(player.x - l.x, player.y - l.y) < 300) { near = l; break; }
  }
  if (near && near.id !== game.areaId) {
    game.areaId = near.id;
    if (!game.shotMode) {
      game.banner = { title: near.name, sub: biomeLabel(near), alpha: 2.4 };
    }
  } else if (!near) game.areaId = null;
  if (game.banner) {
    game.banner.alpha -= dt * 0.55;
    if (game.banner.alpha <= 0) game.banner = null;
  }

  // festival win: home again with all five lit
  if (!quest.done && quest.stage >= 5) {
    const v = landmark('village');
    if (Math.hypot(player.x - v.x, player.y - (v.y + 120)) < 170) {
      quest.done = true;
      game.winTimer = 0;
      sfx.fanfare();
    }
  }
  if (quest.done) {
    game.winTimer += dt;
    if (Math.random() < 0.16) {
      const fx = player.x + (Math.random() - 0.5) * 900;
      const fy = player.y - 260 - Math.random() * 220;
      burst(fx, fy, ['#ffd84d', '#ff7eb0', '#7ee787', '#6ec6ff', '#c99aff'][Math.floor(Math.random() * 5)], 34, 240);
    }
  }

  // particles
  for (const p of game.particles) {
    p.age += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 130 * dt;
  }
  game.particles = game.particles.filter((p) => p.age < p.life);

  const it = nearestInteractable();
  game.prompt = game.dialogue ? null : it ? it.prompt : null;

  // camera follows with a gentle lag, clamped to the world
  const tx = player.x, ty = player.y + game.camOffsetY;
  if (game.snapCamera) { camera.x = tx; camera.y = ty; game.snapCamera = false; }
  camera.x += (tx - camera.x) * Math.min(1, dt * 5);
  camera.y += (ty - camera.y) * Math.min(1, dt * 5);
  const halfW = VIEW.w / 2 / zoom(), halfH = VIEW.h / 2 / zoom();
  camera.x = Math.max(halfW - 60, Math.min(WORLD.w - halfW + 60, camera.x));
  camera.y = Math.max(halfH - 60, Math.min(WORLD.h - halfH + 60, camera.y));
  void time;
}

function biomeLabel(l) {
  const labels = {
    village: 'Clock tower, market stalls and the brass buggy',
    market: 'Fruit stalls and the singing fountain',
    windmill: 'Sails turning over the meadow',
    pinewood: 'Campfire smoke and tall pines',
    waterfall: 'Mirrorfall pours into Mirror Lake',
    observatory: 'Snow, stars and a great brass telescope',
    ruins: 'Pillars of the old sky-temple',
    oasis: 'Palm shade in the Ember Desert',
    harbor: 'Boats, gulls and lantern docks',
    lighthouse: 'Gullspire watches the bay',
  };
  return labels[l.id] || '';
}

// --- render ----------------------------------------------------------------
function render(time) {
  const dark = darkness();
  const night = dark / 0.58;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#79b8d8';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  const z = zoom();
  g.setTransform(z, 0, 0, z, VIEW.w / 2 - camera.x * z, VIEW.h / 2 - camera.y * z);
  g.drawImage(ground, 0, 0);

  const viewL = camera.x - VIEW.w / 2 / z - 220;
  const viewR = camera.x + VIEW.w / 2 / z + 220;
  const viewT = camera.y - VIEW.h / 2 / z - 300;
  const viewB = camera.y + VIEW.h / 2 / z + 220;
  const inView = (x, y) => x > viewL && x < viewR && y > viewT && y < viewB;

  // guide lanterns along the quest route
  if (!quest.done && game.started) {
    const pts = routePoints(quest, player);
    g.fillStyle = 'rgba(255,214,110,0.95)';
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      for (let d = 90; d < len; d += 150) {
        const t = d / len;
        const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
        if (!inView(x, y)) continue;
        const pulse = 6.5 + Math.sin(time * 4 + d * 0.05) * 2;
        g.strokeStyle = 'rgba(138,95,0,0.85)'; g.lineWidth = 2.4;
        g.beginPath(); g.arc(x, y - 14, pulse, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,240,190,0.35)';
        g.beginPath(); g.arc(x, y - 14, pulse * 2.6, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,214,110,0.95)';
      }
    }
  }

  for (const s of decor.shards) if (!s.taken && inView(s.x, s.y)) drawShard(g, s, time);
  for (const c of decor.coins) if (!c.taken && inView(c.x, c.y)) drawCoin(g, c, time);

  // y-sorted world objects and actors
  const drawables = [];
  for (const t of decor.trees) if (inView(t.x, t.y)) drawables.push([t.y, () => drawTree(g, t, time)]);
  for (const r of decor.rocks) if (inView(r.x, r.y)) drawables.push([r.y, () => drawRock(g, r)]);
  for (const h of HOUSES) if (inView(h.x, h.y)) drawables.push([h.y + 30, () => drawHouse(g, h, night)]);
  for (const s of STALLS) if (inView(s.x, s.y)) drawables.push([s.y + 26, () => drawStall(g, s, time)]);
  for (const lamp of decor.lamps) if (inView(lamp.x, lamp.y)) drawables.push([lamp.y, () => drawLamp(g, lamp, night)]);
  for (const l of LANDMARKS) {
    if (inView(l.x, l.y)) {
      const lit = quest.lit.includes(l.id);
      drawables.push([l.y + 40, () => drawLandmark(g, l, time, night, lit)]);
    }
  }
  const targetId = currentQuest(quest).beacon;
  for (const id of ['windmill', 'waterfall', 'observatory', 'ruins', 'lighthouse']) {
    const b = beaconPos(id);
    if (inView(b.x, b.y)) {
      drawables.push([b.y + 10, () =>
        drawBeacon(g, b.x, b.y, quest.lit.includes(id), id === targetId && !quest.done, time)]);
    }
  }
  for (const v of game.villagers) if (inView(v.x, v.y)) drawables.push([v.y + 16, () => drawVillager(g, v, time)]);
  for (const a of game.animals) if (inView(a.x, a.y)) drawables.push([a.y + 10, () => drawAnimal(g, a, time)]);
  drawables.push([buggy.y + 18, () => drawBuggy(g, buggy, time, player.driving, night)]);
  if (!player.driving) drawables.push([player.y + 18, () => drawPlayer(g, player, time, night)]);
  drawables.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of drawables) fn();

  // driver portrait over the buggy so the character reads while driving
  if (player.driving) {
    const head = { ...player, x: buggy.x, y: buggy.y - 6, moving: false, jump: 0 };
    drawPlayer(g, head, time, night);
  }

  // particles
  for (const p of game.particles) {
    g.save();
    g.globalAlpha = Math.max(0, 1 - p.age / p.life);
    g.fillStyle = p.color;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    g.restore();
  }

  // nightfall: blue veil, then warm glows punched back in
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (dark > 0.02) {
    g.fillStyle = `rgba(12,18,52,${dark})`;
    g.fillRect(0, 0, VIEW.w, VIEW.h);
    // stars
    g.fillStyle = `rgba(255,255,240,${night * 0.9})`;
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173.3) % VIEW.w, sy = (i * 97.7) % (VIEW.h * 0.55);
      const tw = 1 + ((i * 7) % 3);
      g.fillRect(sx, sy, tw, tw);
    }
    // moon
    g.fillStyle = `rgba(246,240,210,${0.35 + night * 0.65})`;
    g.beginPath(); g.arc(752, 66, 27, 0, 7); g.fill();
    g.fillStyle = `rgba(12,18,52,${dark})`;
    g.beginPath(); g.arc(767, 57, 23, 0, 7); g.fill();
  }
  if (dark > 0.04) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const glowAt = (wx, wy, r, strength) => {
      const sx = VIEW.w / 2 + (wx - camera.x) * z;
      const sy = VIEW.h / 2 + (wy - camera.y) * z;
      if (sx < -r || sx > VIEW.w + r || sy < -r || sy > VIEW.h + r) return;
      const grad = g.createRadialGradient(sx, sy, 4, sx, sy, r);
      grad.addColorStop(0, `rgba(255,214,130,${strength})`);
      grad.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill();
    };
    glowAt(player.x + 34, player.y, 165, 0.24 * night + 0.05);
    for (const id of quest.lit) {
      const b = beaconPos(id);
      glowAt(b.x, b.y - 66, 190, 0.26 * night + 0.04);
    }
    for (const lamp of decor.lamps) glowAt(lamp.x, lamp.y - 60, 88, 0.26 * night);
    for (const h of HOUSES) glowAt(h.x, h.y, 100, 0.16 * night);
    g.restore();
  }

  // objective arrow above the hero when the target is far
  if (game.started && !quest.done && !game.mapOpen) {
    const t = questTarget(quest);
    const d = Math.hypot(t.x - player.x, t.y - player.y);
    if (d > 520) {
      const ang = Math.atan2(t.y - player.y, t.x - player.x);
      const sx = VIEW.w / 2 + (player.x - camera.x) * z;
      const sy = VIEW.h / 2 + (player.y - camera.y) * z - 128;
      g.save();
      g.translate(sx, sy); g.rotate(ang);
      g.fillStyle = '#ffd84d'; g.strokeStyle = '#8a5f00'; g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(20, 0); g.lineTo(-8, -11); g.lineTo(-2, 0); g.lineTo(-8, 11);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
  }

  // HUD
  if (game.started && game.mapOpen) {
    drawFullMap(g, VIEW, ground, quest, player, time);
  } else if (game.started) {
    drawQuestPanel(g, quest, player);
    drawStats(g, VIEW, quest, player, clockLabel());
    drawMinimap(g, VIEW, ground, quest, player, time);
    drawControlsBar(g, VIEW);
    drawPrompt(g, VIEW, game.prompt);
    drawDialogue(g, VIEW, game.dialogue);
    drawBanner(g, VIEW, game.banner);
    if (quest.done && game.winTimer < 14) drawWin(g, VIEW, quest);
  } else {
    drawQuestPanel(g, quest, player);
    drawMinimap(g, VIEW, ground, quest, player, time);
    drawTitle(g, VIEW, time);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, now / 1000);
  render(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
