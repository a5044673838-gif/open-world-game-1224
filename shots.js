// Deterministic screenshot scenes. Each ?shot= name only places the real
// game state (player, buggy, quest stage, time of day, overlays) so the
// screenshots are honest renders of the game's own code.

export const SHOT_NAMES = ['cover', 'drive', 'map', 'night'];

function placeVillagers(game, spots) {
  for (const [name, x, y] of spots) {
    const v = game.villagers.find((p) => p.name === name);
    if (v) { v.x = x; v.y = y; v.tx = x; v.ty = y; v.moving = false; }
  }
}

export function applyShot(name, game) {
  if (!SHOT_NAMES.includes(name)) return false;
  game.started = true;
  game.shotMode = name;
  game.mapOpen = false;
  game.dialogue = null;
  game.player.driving = false;
  game.player.moving = false;
  game.camOffsetY = 0;

  if (name === 'cover') {
    // Hero on the village road, clock tower + market behind, task 1 active.
    game.player.x = 1360; game.player.y = 1830;
    game.player.faceX = 0.25; game.player.faceY = 1;
    game.buggy.x = 1302; game.buggy.y = 1948; game.buggy.angle = -0.9;
    game.quest.stage = 0; game.quest.lit = [];
    game.timeOfDay = 0.36; // bright morning
    game.zoom = 0.8; // pull back so tower, market and roads all read
    game.camOffsetY = -40;
    game.banner = { title: 'Clocktower Village', sub: 'Home of the Lantern Festival — five beacons await', alpha: 99 };
    placeVillagers(game, [
      ['Maren', 1400, 1600], ['Tobin', 1565, 1610], ['Luma', 1520, 1800],
    ]);
  } else if (name === 'drive') {
    // Driving the brass buggy east over the great plank bridge.
    game.quest.stage = 1; game.quest.lit = ['windmill'];
    game.buggy.x = 1680; game.buggy.y = 830; game.buggy.angle = 0;
    game.player.x = 1680; game.player.y = 830;
    game.player.driving = true;
    game.player.faceX = 1; game.player.faceY = 0;
    game.timeOfDay = 0.42;
    game.zoom = 0.88;
    game.camOffsetY = -170; // frame Mirrorfall above the lake
    game.banner = { title: 'Mirror Lake Bridge', sub: 'Crossing by buggy — Mirrorfall beacon ahead', alpha: 99 };
  } else if (name === 'map') {
    // Full map overlay: whole vale, route to the observatory, two lit.
    // The courier stands at Mirrorfall, so the route hugs the roads.
    game.player.x = 1780; game.player.y = 520;
    game.player.faceX = 0; game.player.faceY = 1;
    game.quest.stage = 2; game.quest.lit = ['windmill', 'waterfall'];
    game.timeOfDay = 0.5;
    game.mapOpen = true;
    game.banner = null;
  } else if (name === 'night') {
    // Dusk at Gullspire: fifth beacon just lit, lantern glow, route home.
    game.quest.stage = 5;
    game.quest.lit = ['windmill', 'waterfall', 'observatory', 'ruins', 'lighthouse'];
    game.player.x = 618; game.player.y = 2226;
    game.player.faceX = -0.4; game.player.faceY = 0.9;
    game.buggy.x = 838; game.buggy.y = 2136; game.buggy.angle = 2.8;
    game.timeOfDay = 0.94; // deep dusk
    game.zoom = 0.85;
    game.camOffsetY = -50;
    game.banner = { title: 'Gullspire Lighthouse', sub: 'Fifth beacon lit — the whole vale glows', alpha: 99 };
    placeVillagers(game, [['Captain Rill', 756, 2176], ['Pell', 906, 2064]]);
  }
  game.snapCamera = true;
  return true;
}
