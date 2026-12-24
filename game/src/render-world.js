// World rendering: trees, houses, stalls, landmark buildings, beacons,
// the brass buggy, collectibles and in-world name signs.
import { LANDMARKS } from './world-data.js';

function shadow(g, x, y, rx, ry) {
  g.fillStyle = 'rgba(20,40,20,0.22)';
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
}

export function drawTree(g, t, time) {
  const { x, y, s } = t;
  shadow(g, x + 8 * s, y + 6 * s, 30 * s, 10 * s);
  if (t.kind === 'pine') {
    g.fillStyle = '#6e4a26';
    g.fillRect(x - 5 * s, y - 16 * s, 10 * s, 20 * s);
    const greens = ['#2e6e46', '#357a4e', '#3f8a58'];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, top = y - (96 - i * 26) * s, bot = y - (30 - i * 4) * s;
      g.fillStyle = greens[i];
      g.beginPath();
      g.moveTo(x - w / 2, bot); g.lineTo(x + w / 2, bot); g.lineTo(x, top);
      g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath(); g.arc(x, y - 92 * s, 6 * s, 0, 7); g.fill();
  } else if (t.kind === 'cactus') {
    g.fillStyle = '#4a9e6e';
    g.strokeStyle = '#35754f'; g.lineWidth = 3 * s;
    const body = (bx, by, w, h) => {
      g.beginPath();
      g.roundRect(bx - w / 2, by - h, w, h, w / 2);
      g.fill(); g.stroke();
    };
    body(x, y, 22 * s, 74 * s);
    body(x - 24 * s, y - 34 * s, 15 * s, 36 * s);
    body(x + 24 * s, y - 46 * s, 15 * s, 44 * s);
    g.fillStyle = '#ff7eb0';
    g.beginPath(); g.arc(x, y - 78 * s, 7 * s, 0, 7); g.fill();
  } else if (t.kind === 'palm') {
    g.strokeStyle = '#8a6a3d'; g.lineWidth = 9 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 * s, y - 44 * s, x + 22 * s, y - 78 * s); g.stroke();
    g.strokeStyle = '#3f9e58'; g.lineWidth = 7 * s;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.sin(time * 0.7 + x) * 0.05;
      g.beginPath();
      g.moveTo(x + 22 * s, y - 78 * s);
      g.quadraticCurveTo(
        x + 22 * s + Math.cos(a) * 34 * s, y - 78 * s + Math.sin(a) * 16 * s - 16 * s,
        x + 22 * s + Math.cos(a) * 56 * s, y - 78 * s + Math.sin(a) * 26 * s + 12 * s);
      g.stroke();
    }
  } else {
    g.fillStyle = '#7a5230';
    g.fillRect(x - 6 * s, y - 30 * s, 12 * s, 34 * s);
    const sway = Math.sin(time * 0.9 + x * 0.01) * 2;
    const blobs = [[0, -62, 40], [-30, -42, 28], [30, -42, 28], [0, -34, 32]];
    const greens = ['#4fae4a', '#5cbc52', '#45a040', '#66c65c'];
    blobs.forEach(([bx, by, r], i) => {
      g.fillStyle = greens[i % greens.length];
      g.beginPath(); g.arc(x + bx * s + sway, y + by * s, r * s, 0, 7); g.fill();
    });
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.beginPath(); g.arc(x - 14 * s + sway, y - 74 * s, 16 * s, 0, 7); g.fill();
    if (t.hue > 0.72) { // apple trees
      g.fillStyle = '#e8483f';
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13 + t.hue * 9;
        g.beginPath();
        g.arc(x + Math.cos(a) * 30 * s + sway, y - 52 * s + Math.sin(a) * 22 * s, 5 * s, 0, 7);
        g.fill();
      }
    }
  }
}

export function drawRock(g, r) {
  shadow(g, r.x + 6, r.y + 5, 26 * r.s, 9 * r.s);
  g.fillStyle = '#9aa3ad';
  g.beginPath();
  g.moveTo(r.x - 24 * r.s, r.y + 8 * r.s);
  g.lineTo(r.x - 12 * r.s, r.y - 20 * r.s);
  g.lineTo(r.x + 8 * r.s, r.y - 28 * r.s);
  g.lineTo(r.x + 26 * r.s, r.y - 6 * r.s);
  g.lineTo(r.x + 20 * r.s, r.y + 10 * r.s);
  g.closePath(); g.fill();
  g.fillStyle = '#b7bfc9';
  g.beginPath();
  g.moveTo(r.x - 12 * r.s, r.y - 20 * r.s);
  g.lineTo(r.x + 8 * r.s, r.y - 28 * r.s);
  g.lineTo(r.x + 10 * r.s, r.y - 2 * r.s);
  g.lineTo(r.x - 6 * r.s, r.y + 2 * r.s);
  g.closePath(); g.fill();
}

export function drawHouse(g, h, night) {
  const { x, y, w, h: hh } = h;
  shadow(g, x + 10, y + hh / 2 + 8, w * 0.58, 16);
  g.fillStyle = h.wall;
  g.strokeStyle = 'rgba(90,60,30,0.55)'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(x - w / 2, y - hh / 2, w, hh, 6); g.fill(); g.stroke();
  // roof
  g.fillStyle = h.roof;
  g.beginPath();
  g.moveTo(x - w / 2 - 14, y - hh / 2 + 6);
  g.lineTo(x, y - hh / 2 - 52);
  g.lineTo(x + w / 2 + 14, y - hh / 2 + 6);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,30,20,0.45)'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath();
  g.moveTo(x - w / 2 - 14, y - hh / 2 + 6); g.lineTo(x, y - hh / 2 - 52);
  g.lineTo(x, y - hh / 2 + 6); g.closePath(); g.fill();
  // chimney + door + windows
  g.fillStyle = '#8a8f96';
  g.fillRect(x + w * 0.24, y - hh / 2 - 44, 16, 30);
  g.fillStyle = '#6e4a26';
  g.beginPath(); g.roundRect(x - 13, y + hh / 2 - 44, 26, 44, 10); g.fill();
  g.fillStyle = '#ffd84d';
  g.beginPath(); g.arc(x + 7, y + hh / 2 - 22, 3.4, 0, 7); g.fill();
  for (const wx of [x - w * 0.32, x + w * 0.32]) {
    g.fillStyle = night > 0.25 ? '#ffca5c' : '#bfe3f2';
    g.strokeStyle = '#6e4a26'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(wx - 13, y - 8, 26, 26, 4); g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(wx, y - 8); g.lineTo(wx, y + 18);
    g.moveTo(wx - 13, y + 5); g.lineTo(wx + 13, y + 5);
    g.stroke();
  }
}

export function drawStall(g, s, time) {
  shadow(g, s.x + 6, s.y + 34, 52, 12);
  g.fillStyle = '#8a5f36';
  g.fillRect(s.x - 46, s.y + 2, 92, 34);
  g.fillStyle = '#a9763f';
  g.fillRect(s.x - 46, s.y + 2, 92, 10);
  // goods: fruit piles
  const goods = ['#e8483f', '#ffb84d', '#7ec850', '#c99aff'];
  goods.forEach((c, i) => {
    g.fillStyle = c;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.arc(s.x - 32 + i * 22 + (k % 2) * 9, s.y - 4 - Math.floor(k / 2) * 8, 6.5, 0, 7);
      g.fill();
    }
  });
  // striped awning
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#fff6e8' : s.color;
    g.beginPath();
    g.moveTo(s.x - 54 + i * 18, s.y - 18);
    g.lineTo(s.x - 44 + i * 18, s.y - 52);
    g.lineTo(s.x - 26 + i * 18, s.y - 52);
    g.lineTo(s.x - 36 + i * 18, s.y - 18);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#6e4a26'; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(s.x - 50, s.y - 18); g.lineTo(s.x - 50, s.y + 34);
  g.moveTo(s.x + 50, s.y - 18); g.lineTo(s.x + 50, s.y + 34);
  g.stroke();
  void time;
}

function labelPill(g, x, y, text, scale = 1) {
  g.font = `700 ${Math.round(19 * scale)}px system-ui, sans-serif`;
  const w = g.measureText(text).width + 26 * scale;
  g.fillStyle = 'rgba(24,32,48,0.78)';
  g.beginPath(); g.roundRect(x - w / 2, y - 17 * scale, w, 34 * scale, 17 * scale); g.fill();
  g.strokeStyle = 'rgba(255,216,120,0.9)'; g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#fff6e0';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y + 1);
}

// Each landmark building, drawn at its world spot with a readable name sign.
export function drawLandmark(g, l, time, night, beaconLit) {
  const { x, y } = l;
  if (l.id === 'village') {
    // clock tower
    shadow(g, x + 14, y + 66, 62, 16);
    g.fillStyle = '#e8dcc0'; g.strokeStyle = 'rgba(90,60,30,0.6)'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x - 38, y - 150, 76, 216, 8); g.fill(); g.stroke();
    g.fillStyle = '#c0503c';
    g.beginPath();
    g.moveTo(x - 52, y - 146); g.lineTo(x, y - 226); g.lineTo(x + 52, y - 146);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd84d';
    g.beginPath(); g.arc(x, y - 232, 9, 0, 7); g.fill();
    // clock face
    g.fillStyle = '#fffaf0';
    g.beginPath(); g.arc(x, y - 104, 30, 0, 7); g.fill();
    g.strokeStyle = '#5e4630'; g.lineWidth = 4; g.stroke();
    const ang = time * 0.05;
    g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 104);
    g.lineTo(x + Math.sin(ang) * 20, y - 104 - Math.cos(ang) * 20); g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(x, y - 104);
    g.lineTo(x + Math.sin(ang * 12) * 25, y - 104 - Math.cos(ang * 12) * 25); g.stroke();
    g.fillStyle = night > 0.25 ? '#ffca5c' : '#bfe3f2';
    g.beginPath(); g.roundRect(x - 14, y - 40, 28, 40, 12); g.fill();
    g.fillStyle = '#6e4a26';
    g.beginPath(); g.roundRect(x - 16, y + 14, 32, 52, 14); g.fill();
    // bunting to the plaza
    g.strokeStyle = 'rgba(90,60,30,0.7)'; g.lineWidth = 2.4;
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + dir * 30, y - 130);
      g.quadraticCurveTo(x + dir * 130, y - 70, x + dir * 210, y - 96);
      g.stroke();
      const cols = ['#e8483f', '#ffd84d', '#3e8ac9', '#4a9e6e', '#ff7eb0'];
      for (let i = 0; i < 7; i++) {
        const t = (i + 0.5) / 7;
        const bx = x + dir * (30 + 180 * t);
        const by = y - 130 + (Math.sin(t * Math.PI) * 46) + 34 * t;
        g.fillStyle = cols[i % cols.length];
        g.beginPath();
        g.moveTo(bx - 9, by); g.lineTo(bx + 9, by); g.lineTo(bx, by + 20);
        g.closePath(); g.fill();
      }
    }
    labelPill(g, x, y - 268, 'Clocktower Village');
  } else if (l.id === 'market') {
    // fountain
    shadow(g, x, y + 40, 74, 18);
    g.fillStyle = '#b9c4ce';
    g.beginPath(); g.ellipse(x, y + 16, 72, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#55b6e8';
    g.beginPath(); g.ellipse(x, y + 10, 60, 23, 0, 0, 7); g.fill();
    g.fillStyle = '#9aa7b4';
    g.fillRect(x - 8, y - 52, 16, 62);
    g.beginPath(); g.ellipse(x, y - 52, 30, 12, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(160,220,250,0.9)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const ph = (time * 1.6 + Math.abs(i) * 0.3) % 1;
      g.beginPath();
      g.moveTo(x, y - 66);
      g.quadraticCurveTo(x + i * 22, y - 96, x + i * 34, y - 30 + ph * 26);
      g.stroke();
    }
    labelPill(g, x, y - 128, 'Market Square');
  } else if (l.id === 'windmill') {
    shadow(g, x + 16, y + 74, 70, 18);
    g.fillStyle = '#f2e6cc'; g.strokeStyle = 'rgba(90,60,30,0.6)'; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 46, y + 72); g.lineTo(x - 30, y - 92);
    g.lineTo(x + 30, y - 92); g.lineTo(x + 46, y + 72);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8a5f36';
    g.beginPath();
    g.moveTo(x - 44, y - 88); g.lineTo(x, y - 140); g.lineTo(x + 44, y - 88);
    g.closePath(); g.fill();
    g.fillStyle = '#6e4a26';
    g.beginPath(); g.roundRect(x - 14, y + 24, 28, 48, 12); g.fill();
    g.fillStyle = night > 0.25 ? '#ffca5c' : '#bfe3f2';
    g.beginPath(); g.roundRect(x - 11, y - 48, 22, 24, 4); g.fill();
    // turning sails
    const a0 = time * 0.55;
    g.save(); g.translate(x, y - 104); g.rotate(a0);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.fillStyle = '#fff6e8'; g.strokeStyle = '#8a5f36'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(16, -104); g.lineTo(44, -104); g.lineTo(20, 0);
      g.closePath(); g.fill(); g.stroke();
    }
    g.restore();
    g.fillStyle = '#c0503c';
    g.beginPath(); g.arc(x, y - 104, 11, 0, 7); g.fill();
    labelPill(g, x, y - 252, 'Windmill Hill');
  } else if (l.id === 'pinewood') {
    // campfire ring + totem
    shadow(g, x, y + 26, 56, 14);
    g.fillStyle = '#9aa3ad';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.beginPath(); g.arc(x + Math.cos(a) * 40, y + 8 + Math.sin(a) * 17, 9, 0, 7); g.fill();
    }
    const fl = 1 + Math.sin(time * 9) * 0.14;
    g.fillStyle = '#ff8a3d';
    g.beginPath();
    g.moveTo(x - 18, y + 12); g.quadraticCurveTo(x, y - 52 * fl, x + 18, y + 12);
    g.closePath(); g.fill();
    g.fillStyle = '#ffd84d';
    g.beginPath();
    g.moveTo(x - 9, y + 12); g.quadraticCurveTo(x, y - 30 * fl, x + 9, y + 12);
    g.closePath(); g.fill();
    g.fillStyle = '#7a5230';
    g.fillRect(x + 84, y - 118, 20, 128);
    g.fillStyle = '#e8483f'; g.fillRect(x + 80, y - 118, 28, 24);
    g.fillStyle = '#3e8ac9'; g.fillRect(x + 80, y - 88, 28, 24);
    g.fillStyle = '#ffd84d'; g.fillRect(x + 80, y - 58, 28, 24);
    labelPill(g, x, y - 162, 'Pinewood Camp');
  } else if (l.id === 'waterfall') {
    // cliff + falls into a plunge pool
    g.fillStyle = '#8d97a3';
    g.beginPath();
    g.moveTo(x - 190, y + 96); g.lineTo(x - 150, y - 150); g.lineTo(x + 150, y - 150);
    g.lineTo(x + 190, y + 96); g.closePath(); g.fill();
    g.fillStyle = '#a7b2be';
    g.beginPath();
    g.moveTo(x - 150, y - 150); g.lineTo(x - 40, y - 150); g.lineTo(x - 70, y + 96);
    g.lineTo(x - 190, y + 96); g.closePath(); g.fill();
    g.fillStyle = '#5cbc52';
    g.beginPath(); g.ellipse(x, y - 152, 168, 26, 0, 0, 7); g.fill();
    const grad = g.createLinearGradient(x, y - 150, x, y + 90);
    grad.addColorStop(0, '#aee2fa'); grad.addColorStop(1, '#55b6e8');
    g.fillStyle = grad;
    g.fillRect(x - 44, y - 148, 88, 238);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const fx = x - 32 + i * 16;
      const off = (time * 190 + i * 47) % 70;
      g.beginPath(); g.moveTo(fx, y - 140 + off); g.lineTo(fx, y - 96 + off); g.stroke();
      g.beginPath(); g.moveTo(fx, y - 40 + off); g.lineTo(fx, y + 4 + off); g.stroke();
    }
    g.fillStyle = '#55b6e8';
    g.beginPath(); g.ellipse(x, y + 104, 150, 40, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 7; i++) {
      const a = time * 2 + i * 0.9;
      g.beginPath();
      g.ellipse(x + Math.sin(a) * 62, y + 96 + Math.cos(a * 1.3) * 12, 26, 9, 0, 0, 7);
      g.fill();
    }
    // rainbow mist
    g.lineWidth = 7;
    ['rgba(255,110,110,0.5)', 'rgba(255,200,80,0.5)', 'rgba(110,220,140,0.5)', 'rgba(110,170,255,0.5)']
      .forEach((c, i) => {
        g.strokeStyle = c;
        g.beginPath(); g.arc(x, y + 92, 118 - i * 9, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      });
    labelPill(g, x - 252, y + 118, 'Mirrorfall');
  } else if (l.id === 'observatory') {
    shadow(g, x + 16, y + 80, 96, 20);
    g.fillStyle = '#dfe6f2'; g.strokeStyle = 'rgba(60,70,110,0.6)'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x - 78, y - 30, 156, 104, 10); g.fill(); g.stroke();
    g.fillStyle = '#5a4a9e';
    g.beginPath(); g.arc(x, y - 30, 82, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2e2660';
    g.save(); g.translate(x, y - 30); g.rotate(-0.62);
    g.fillRect(-8, -118, 34, 118);
    g.restore();
    g.fillStyle = '#ffd84d';
    g.beginPath(); g.arc(x + 52, y - 118, 10, 0, 7); g.fill();
    g.fillStyle = '#6e4a26';
    g.beginPath(); g.roundRect(x - 15, y + 26, 30, 48, 13); g.fill();
    for (const wx of [x - 48, x + 48]) {
      g.fillStyle = night > 0.25 ? '#ffca5c' : '#bfe3f2';
      g.beginPath(); g.roundRect(wx - 12, y + 6, 24, 24, 4); g.fill();
    }
    // snow drifts
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(x - 92, y + 72, 52, 15, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 96, y + 74, 58, 16, 0, 0, 7); g.fill();
    labelPill(g, x, y - 176, 'Star Observatory');
  } else if (l.id === 'ruins') {
    shadow(g, x, y + 84, 150, 22);
    g.fillStyle = '#cfc4a8';
    g.beginPath(); g.ellipse(x, y + 66, 168, 34, 0, 0, 7); g.fill();
    const pillars = [[-130, 150], [-72, 196], [0, 120], [72, 210], [130, 140]];
    for (const [px, ph] of pillars) {
      g.fillStyle = '#e2d8bc'; g.strokeStyle = 'rgba(110,95,60,0.6)'; g.lineWidth = 3;
      g.beginPath(); g.roundRect(x + px - 19, y + 66 - ph, 38, ph, 5); g.fill(); g.stroke();
      g.fillStyle = '#cfc4a8';
      g.fillRect(x + px - 25, y + 60 - ph, 50, 16);
      g.strokeStyle = 'rgba(110,95,60,0.35)'; g.lineWidth = 2.4;
      for (const gx of [-9, 0, 9]) {
        g.beginPath();
        g.moveTo(x + px + gx, y + 76 - ph); g.lineTo(x + px + gx, y + 60);
        g.stroke();
      }
      // vines
      g.strokeStyle = '#4a9e58'; g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x + px - 16, y + 60);
      g.quadraticCurveTo(x + px + 20, y + 60 - ph * 0.5, x + px - 8, y + 70 - ph);
      g.stroke();
    }
    g.fillStyle = '#d8cdae';
    g.save(); g.translate(x - 96, y + 84); g.rotate(0.5);
    g.fillRect(-42, -13, 84, 26); g.restore();
    labelPill(g, x, y - 196, 'Sunken Ruins');
  } else if (l.id === 'oasis') {
    g.fillStyle = '#55b6e8';
    g.beginPath(); g.ellipse(x, y + 30, 128, 46, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.beginPath(); g.ellipse(x - 34, y + 18, 52, 13, 0, 0, 7); g.fill();
    // tent
    shadow(g, x - 120, y + 44, 62, 14);
    g.fillStyle = '#d97b2f';
    g.beginPath();
    g.moveTo(x - 184, y + 42); g.lineTo(x - 120, y - 62); g.lineTo(x - 56, y + 42);
    g.closePath(); g.fill();
    g.fillStyle = '#b85f1f';
    g.beginPath();
    g.moveTo(x - 120, y - 62); g.lineTo(x - 56, y + 42); g.lineTo(x - 120, y + 42);
    g.closePath(); g.fill();
    g.fillStyle = '#5e3a16';
    g.beginPath();
    g.moveTo(x - 138, y + 42); g.lineTo(x - 120, y - 6); g.lineTo(x - 102, y + 42);
    g.closePath(); g.fill();
    labelPill(g, x, y - 112, 'Ember Oasis');
  } else if (l.id === 'harbor') {
    // docks + boats on the bay shore
    g.fillStyle = '#8a5f36';
    g.fillRect(x - 170, y + 66, 340, 26);
    for (let i = 0; i < 8; i++) g.fillRect(x - 160 + i * 44, y + 88, 12, 44);
    const boats = [[-110, 150, '#c0503c'], [30, 168, '#3e8ac9'], [140, 146, '#e8a83d']];
    for (const [bx, by, col] of boats) {
      const bob = Math.sin(time * 1.4 + bx) * 4;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x + bx - 52, y + by + bob);
      g.lineTo(x + bx + 52, y + by + bob);
      g.lineTo(x + bx + 34, y + by + 30 + bob);
      g.lineTo(x + bx - 34, y + by + 30 + bob);
      g.closePath(); g.fill();
      g.strokeStyle = '#6e4a26'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x + bx, y + by + bob); g.lineTo(x + bx, y + by - 74 + bob); g.stroke();
      g.fillStyle = '#fff6e8';
      g.beginPath();
      g.moveTo(x + bx + 4, y + by - 70 + bob);
      g.lineTo(x + bx + 4, y + by - 8 + bob);
      g.lineTo(x + bx + 42, y + by - 8 + bob);
      g.closePath(); g.fill();
    }
    labelPill(g, x, y - 66, 'Lantern Harbor');
  } else if (l.id === 'lighthouse') {
    shadow(g, x + 16, y + 92, 66, 16);
    // striped tower
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? '#fff6e8' : '#d94f4f';
      const wTop = 34 - i * 3.4, wBot = 38 - i * 3.4;
      const yTop = y + 88 - (i + 1) * 44, yBot = y + 88 - i * 44;
      g.beginPath();
      g.moveTo(x - wBot, yBot); g.lineTo(x - wTop, yTop);
      g.lineTo(x + wTop, yTop); g.lineTo(x + wBot, yBot);
      g.closePath(); g.fill();
    }
    g.fillStyle = '#31597e';
    g.fillRect(x - 30, y - 148, 60, 16);
    g.fillStyle = beaconLit || night > 0.3 ? '#ffe98a' : '#cfd8e2';
    g.beginPath(); g.roundRect(x - 20, y - 182, 40, 36, 6); g.fill();
    g.strokeStyle = '#31597e'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#d94f4f';
    g.beginPath();
    g.moveTo(x - 30, y - 180); g.lineTo(x, y - 220); g.lineTo(x + 30, y - 180);
    g.closePath(); g.fill();
    g.fillStyle = '#6e4a26';
    g.beginPath(); g.roundRect(x - 13, y + 44, 26, 44, 12); g.fill();
    if (night > 0.25) {
      // rotating beam
      const a = time * 0.5;
      const grad = g.createRadialGradient(x, y - 164, 10, x, y - 164, 460);
      grad.addColorStop(0, 'rgba(255,240,170,0.55)');
      grad.addColorStop(1, 'rgba(255,240,170,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x, y - 164);
      g.lineTo(x + Math.cos(a - 0.16) * 460, y - 164 + Math.sin(a - 0.16) * 460);
      g.lineTo(x + Math.cos(a + 0.16) * 460, y - 164 + Math.sin(a + 0.16) * 460);
      g.closePath(); g.fill();
    }
    labelPill(g, x, y - 262, 'Gullspire Lighthouse');
  }
}

export function drawBeacon(g, x, y, lit, isTarget, time) {
  shadow(g, x, y + 26, 40, 12);
  g.fillStyle = '#8d97a3'; g.strokeStyle = 'rgba(70,80,95,0.7)'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - 30, y + 28); g.lineTo(x - 16, y - 44); g.lineTo(x + 16, y - 44);
  g.lineTo(x + 30, y + 28); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5e4630';
  g.beginPath(); g.ellipse(x, y - 46, 34, 12, 0, 0, 7); g.fill();
  if (lit) {
    const fl = 1 + Math.sin(time * 8 + x) * 0.12;
    const grad = g.createRadialGradient(x, y - 66, 4, x, y - 66, 96);
    grad.addColorStop(0, 'rgba(255,214,110,0.5)');
    grad.addColorStop(1, 'rgba(255,180,60,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y - 66, 96, 0, 7); g.fill();
    g.fillStyle = '#ff8a3d';
    g.beginPath();
    g.moveTo(x - 20, y - 46);
    g.quadraticCurveTo(x, y - 118 * fl, x + 20, y - 46);
    g.closePath(); g.fill();
    g.fillStyle = '#ffd84d';
    g.beginPath();
    g.moveTo(x - 11, y - 46);
    g.quadraticCurveTo(x, y - 88 * fl, x + 11, y - 46);
    g.closePath(); g.fill();
    g.fillStyle = '#fff6d8';
    g.beginPath(); g.arc(x, y - 58, 7, 0, 7); g.fill();
  } else {
    g.fillStyle = '#4a4038';
    g.beginPath(); g.ellipse(x, y - 48, 24, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#6e5a44';
    g.fillRect(x - 18, y - 56, 36, 7);
  }
  if (isTarget) {
    const bob = Math.sin(time * 3.2) * 8;
    g.fillStyle = '#ffd84d'; g.strokeStyle = '#8a5f00'; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, y - 128 + bob);
    g.lineTo(x - 17, y - 160 + bob);
    g.lineTo(x + 17, y - 160 + bob);
    g.closePath(); g.fill(); g.stroke();
    labelPill(g, x, y - 190 + bob, 'BEACON', 0.82);
  }
}

// The little brass buggy: rounded body, canopy, lantern headlights, wheels.
export function drawBuggy(g, buggy, time, driving, night) {
  const { x, y, angle } = buggy;
  shadow(g, x + 6, y + 22, 52, 15);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (night > 0.2 || driving) {
    const grad = g.createRadialGradient(46, 0, 6, 46, 0, 190);
    grad.addColorStop(0, 'rgba(255,238,170,0.5)');
    grad.addColorStop(1, 'rgba(255,238,170,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(40, -12); g.lineTo(230, -58); g.lineTo(230, 58); g.lineTo(40, 12);
    g.closePath(); g.fill();
  }
  // wheels
  g.fillStyle = '#2e2a26';
  for (const [wx, wy] of [[-30, -26], [30, -26], [-30, 26], [30, 26]]) {
    g.beginPath(); g.arc(wx, wy, 13, 0, 7); g.fill();
    g.fillStyle = '#c9a24d';
    g.beginPath(); g.arc(wx, wy, 5.5, 0, 7); g.fill();
    g.fillStyle = '#2e2a26';
  }
  // body
  const grad = g.createLinearGradient(0, -30, 0, 30);
  grad.addColorStop(0, '#e8b84d'); grad.addColorStop(1, '#c98a2f');
  g.fillStyle = grad; g.strokeStyle = '#7a5410'; g.lineWidth = 3.4;
  g.beginPath(); g.roundRect(-48, -28, 98, 56, 20); g.fill(); g.stroke();
  g.fillStyle = '#2f7e8a';
  g.beginPath(); g.roundRect(-26, -22, 46, 44, 14); g.fill(); g.stroke();
  g.fillStyle = 'rgba(190,235,250,0.85)';
  g.beginPath(); g.roundRect(8, -18, 16, 36, 7); g.fill();
  // lanterns on the nose
  for (const ly of [-17, 17]) {
    g.fillStyle = '#ffe98a'; g.strokeStyle = '#7a5410'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(48, ly, 8, 0, 7); g.fill(); g.stroke();
  }
  // roof rack with spare lanterns
  g.fillStyle = '#8a5f36';
  g.fillRect(-40, -16, 18, 32);
  g.fillStyle = '#ffd84d';
  g.beginPath(); g.arc(-31, -8, 6, 0, 7); g.fill();
  g.beginPath(); g.arc(-31, 8, 6, 0, 7); g.fill();
  g.restore();
  void time;
}

export function drawLamp(g, lamp, night) {
  g.strokeStyle = '#4a4238'; g.lineWidth = 4.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(lamp.x, lamp.y); g.lineTo(lamp.x, lamp.y - 52); g.stroke();
  g.fillStyle = night > 0.15 ? '#ffdf8a' : '#f2ead2';
  g.strokeStyle = '#4a4238'; g.lineWidth = 2.6;
  g.beginPath(); g.roundRect(lamp.x - 9, lamp.y - 70, 18, 20, 5); g.fill(); g.stroke();
  g.fillStyle = '#4a4238';
  g.beginPath();
  g.moveTo(lamp.x - 13, lamp.y - 68); g.lineTo(lamp.x, lamp.y - 82); g.lineTo(lamp.x + 13, lamp.y - 68);
  g.closePath(); g.fill();
}

export function drawShard(g, s, time) {
  const bob = Math.sin(time * 2.6 + s.x * 0.05) * 5;
  const grad = g.createRadialGradient(s.x, s.y - 22 + bob, 2, s.x, s.y - 22 + bob, 44);
  grad.addColorStop(0, 'rgba(170,230,255,0.8)');
  grad.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = grad;
  g.beginPath(); g.arc(s.x, s.y - 22 + bob, 44, 0, 7); g.fill();
  g.fillStyle = '#aee6ff'; g.strokeStyle = '#3e8ac9'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(s.x, s.y - 46 + bob);
  g.lineTo(s.x + 11, s.y - 22 + bob);
  g.lineTo(s.x, s.y + 2 + bob);
  g.lineTo(s.x - 11, s.y - 22 + bob);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(s.x - 3, s.y - 30 + bob, 3.4, 0, 7); g.fill();
}

export function drawCoin(g, c, time) {
  const squish = Math.abs(Math.cos(time * 3 + c.x * 0.04));
  g.fillStyle = '#ffd84d'; g.strokeStyle = '#b8860b'; g.lineWidth = 2.4;
  g.beginPath();
  g.ellipse(c.x, c.y - 12 + Math.sin(time * 2.4 + c.y) * 3, 4 + squish * 8, 12, 0, 0, 7);
  g.fill(); g.stroke();
  g.fillStyle = '#fff3b0';
  g.beginPath();
  g.ellipse(c.x, c.y - 12 + Math.sin(time * 2.4 + c.y) * 3, 2 + squish * 4, 7, 0, 0, 7);
  g.fill();
}

export function landmarkLabelAt(g, l) {
  return LANDMARKS.includes(l);
}
