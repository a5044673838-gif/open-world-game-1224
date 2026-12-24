// Lantern Vale — world data: size, landmarks, roads, quests, people.
// Everything geographic lives here so terrain, rendering and the minimap
// all agree on one map.

export const WORLD = { w: 3400, h: 2600 };

// The lake and the southern sea are ellipses / bands tested by terrain.js.
export const LAKE = { x: 1780, y: 830, rx: 560, ry: 350 };
export const BRIDGE = { x0: 1180, x1: 2380, y: 830, half: 46 }; // plank causeway over the lake
export const SEA_Y = 2380; // sea fills the south-west below this line

export const LANDMARKS = [
  { id: 'village', name: 'Clocktower Village', short: 'Village', x: 1450, y: 1520, icon: 'tower' },
  { id: 'market', name: 'Market Square', short: 'Market', x: 1600, y: 1660, icon: 'stall' },
  { id: 'windmill', name: 'Windmill Hill', short: 'Windmill', x: 930, y: 1080, icon: 'windmill' },
  { id: 'pinewood', name: 'Pinewood Camp', short: 'Pinewood', x: 540, y: 560, icon: 'pine' },
  { id: 'waterfall', name: 'Mirrorfall', short: 'Waterfall', x: 1780, y: 400, icon: 'falls' },
  { id: 'observatory', name: 'Star Observatory', short: 'Observatory', x: 2780, y: 540, icon: 'dome' },
  { id: 'ruins', name: 'Sunken Ruins', short: 'Ruins', x: 2920, y: 1480, icon: 'pillar' },
  { id: 'oasis', name: 'Ember Oasis', short: 'Oasis', x: 2830, y: 2140, icon: 'palm' },
  { id: 'harbor', name: 'Lantern Harbor', short: 'Harbor', x: 780, y: 2160, icon: 'anchor' },
  { id: 'lighthouse', name: 'Gullspire Lighthouse', short: 'Lighthouse', x: 400, y: 2260, icon: 'lighthouse' },
];

export function landmark(id) {
  return LANDMARKS.find((l) => l.id === id);
}

// Road polylines. The dashed quest route follows these through waypoints.
export const ROADS = [
  // village -> windmill -> pinewood
  [[1450, 1520], [1240, 1380], [1080, 1220], [930, 1080], [760, 880], [620, 700], [540, 560]],
  // village -> north shore -> bridge west end
  [[1450, 1520], [1380, 1280], [1300, 1060], [1240, 900], [1180, 830]],
  // the bridge itself, west to east
  [[1180, 830], [1500, 830], [1780, 830], [2100, 830], [2380, 830]],
  // bridge east end -> observatory (snow road)
  [[2380, 830], [2520, 720], [2660, 620], [2780, 540]],
  // waterfall spur from mid-bridge north shore path
  [[1780, 830], [1780, 640], [1780, 470], [1780, 400]],
  // village -> market -> east road -> ruins
  [[1450, 1520], [1600, 1660], [1950, 1620], [2350, 1560], [2680, 1510], [2920, 1480]],
  // ruins -> observatory
  [[2920, 1480], [2900, 1100], [2840, 800], [2780, 540]],
  // ruins -> oasis
  [[2920, 1480], [2900, 1820], [2830, 2140]],
  // village -> harbor -> lighthouse
  [[1450, 1520], [1240, 1780], [1020, 1980], [780, 2160], [580, 2230], [400, 2260]],
  // market -> oasis south road
  [[1600, 1660], [2050, 1900], [2450, 2050], [2830, 2140]],
  // windmill -> bridge west (lakeside lane)
  [[930, 1080], [1050, 950], [1180, 860]],
];

// Five beacons to relight, in quest order, each with the road waypoints
// the dashed route follows from the previous stop.
export const QUESTS = [
  {
    beacon: 'windmill', title: 'Relight the Windmill beacon',
    hint: 'West road out of the village. Press E at the beacon.',
    via: [[1240, 1380], [1080, 1220]],
  },
  {
    beacon: 'waterfall', title: 'Relight the Mirrorfall beacon',
    hint: 'Over the Mirror Lake plank bridge, then climb north.',
    via: [[1050, 950], [1180, 860], [1500, 830], [1780, 830], [1780, 640], [1780, 470]],
  },
  {
    beacon: 'observatory', title: 'Relight the Observatory beacon',
    hint: 'Back over the bridge, up the snow road to the dome.',
    via: [[1780, 640], [1780, 830], [2100, 830], [2380, 830], [2520, 720], [2660, 620]],
  },
  {
    beacon: 'ruins', title: 'Relight the Sunken Ruins beacon',
    hint: 'Ride the east cliff road down to the old pillars.',
    via: [[2840, 800], [2900, 1100]],
  },
  {
    beacon: 'lighthouse', title: 'Relight the Gullspire beacon',
    hint: 'Cross the vale: east road, village, harbor road.',
    via: [[2680, 1510], [2350, 1560], [1950, 1620], [1600, 1660], [1450, 1520],
          [1240, 1780], [1020, 1980], [780, 2160], [580, 2230]],
  },
  {
    beacon: 'village', title: 'Return to Clocktower Village',
    hint: 'All five beacons burn. Come home for the Lantern Festival!',
    via: [[580, 2230], [780, 2160], [1020, 1980], [1240, 1780]],
  },
];

// Beacon braziers stand a little beside each landmark building.
export const BEACON_OFFSET = {
  windmill: [120, 60], waterfall: [150, 40], observatory: [-150, 90],
  ruins: [0, 130], lighthouse: [130, -30],
};

export function beaconPos(id) {
  const l = landmark(id);
  const o = BEACON_OFFSET[id] || [0, 0];
  return { x: l.x + o[0], y: l.y + o[1] };
}

export const VILLAGERS = [
  { name: 'Maren', role: 'Mayor', home: [1380, 1600], color: '#b84a6e', hat: '#7c2d4e',
    lines: ['Five beacons, one courier, one long day. That is the festival recipe.',
            'The brass buggy by the fountain is yours. E to drive, E to hop out.',
            'Press M any time — the whole vale fits on one map.'] },
  { name: 'Tobin', role: 'Baker', home: [1560, 1580], color: '#c98a3d', hat: '#f2ead8',
    lines: ['Fresh honey buns! Take one for the road, courier.',
            'Star shards glint off the paths. Worth picking up, trust me.'] },
  { name: 'Pell', role: 'Fisher', home: [820, 2090], color: '#3d7ea6', hat: '#e8c84a',
    lines: ['Mirror Lake is too deep to wade. The plank bridge is the way across.',
            'Ducks own this harbor. I just pay them rent in crumbs.'] },
  { name: 'Sable', role: 'Stargazer', home: [2690, 640], color: '#5a4a9e', hat: '#2e2660',
    lines: ['The observatory beacon went dark in the spring storms.',
            'At dusk the whole vale glows if you have done your rounds.'] },
  { name: 'Wren', role: 'Forester', home: [600, 640], color: '#4a7c4f', hat: '#33543a',
    lines: ['Pinewood is quiet, but the deer will follow you for apples.',
            'Sprint with Shift, but mind your stamina bar.'] },
  { name: 'Odo', role: 'Ruins keeper', home: [2820, 1560], color: '#8a6a4a', hat: '#5e4630',
    lines: ['These pillars held up a sky-temple, or so the carvings claim.',
            'Coins hide in the grass along every road. Keep your eyes down.'] },
  { name: 'Luma', role: 'Lamplighter', home: [1520, 1440], color: '#d97b2f', hat: '#8a4a1a',
    lines: ['Your lantern never goes out. Handy when the vale turns blue.',
            'Walk, or take the buggy — the vale can be crossed either way.'] },
  { name: 'Captain Rill', role: 'Harbor master', home: [700, 2220], color: '#31597e', hat: '#1d3550',
    lines: ['Gullspire light guides my boats home. See that it burns tonight.',
            'The coast road floods at the sandbar. Stick to the planks and path.'] },
];

// Deterministic RNG so every visit (and every screenshot) grows the same vale.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const START = { x: 1450, y: 1640 };
export const BUGGY_HOME = { x: 1330, y: 1620, angle: -0.4 };
