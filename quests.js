// Quest chain: relight the five beacons in order, then come home.
// Also owns the route waypoints the minimap and guide lanterns follow.
import { QUESTS, beaconPos, landmark } from './world-data.js';

export function makeQuestState() {
  return { stage: 0, lit: [], done: false };
}

export function currentQuest(state) {
  return QUESTS[Math.min(state.stage, QUESTS.length - 1)];
}

export function questTarget(state) {
  const q = currentQuest(state);
  if (q.beacon === 'village') {
    const l = landmark('village');
    return { x: l.x, y: l.y + 120 };
  }
  return beaconPos(q.beacon);
}

// Full dashed route: player -> road waypoints -> objective. Waypoints the
// player has already passed (behind them) are dropped for a clean line.
export function routePoints(state, player) {
  const q = currentQuest(state);
  const target = questTarget(state);
  const pts = [{ x: player.x, y: player.y }];
  for (const [x, y] of q.via) {
    const dPlayer = Math.hypot(x - player.x, y - player.y);
    const dTarget = Math.hypot(x - target.x, y - target.y);
    const direct = Math.hypot(player.x - target.x, player.y - target.y);
    if (dPlayer > 90 && dPlayer + dTarget < direct * 1.9 + 700) pts.push({ x, y });
  }
  pts.push(target);
  return pts;
}

export function questDistance(state, player) {
  const pts = routePoints(state, player);
  let d = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    d += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  }
  return Math.round(d / 10); // "paces" for the HUD
}

export function beaconsLit(state) {
  return state.lit.length;
}
