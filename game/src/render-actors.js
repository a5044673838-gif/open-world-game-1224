// Actors: the lantern courier hero, named villagers and wandering animals.
// All drawn in code with simple shapes, outlines and soft shadows.

function shadow(g, x, y, rx, ry) {
  g.fillStyle = 'rgba(20,40,20,0.25)';
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
}

function nameTag(g, x, y, text) {
  g.font = '700 15px system-ui, sans-serif';
  const w = g.measureText(text).width + 18;
  g.fillStyle = 'rgba(24,32,48,0.72)';
  g.beginPath(); g.roundRect(x - w / 2, y - 13, w, 26, 13); g.fill();
  g.fillStyle = '#fff6e0';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y + 1);
}

// The hero: teal coat, orange scarf, wide hat, glowing hand lantern.
export function drawPlayer(g, p, time, night) {
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(time * 2) * 1.2;
  const jumpY = p.jump > 0 ? Math.sin(p.jump * Math.PI) * 34 : 0;
  shadow(g, p.x, p.y + 24, 24 - jumpY * 0.25, 8);
  const x = p.x, y = p.y - bob - jumpY;
  const step = p.moving ? Math.sin(p.walkPhase) * 11 : 0;
  // boots
  g.fillStyle = '#5e3a16';
  g.beginPath(); g.ellipse(x - 9 + step * 0.6, y + 22, 8, 5.5, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x + 9 - step * 0.6, y + 22, 8, 5.5, 0, 0, 7); g.fill();
  // coat
  const grad = g.createLinearGradient(x, y - 26, x, y + 24);
  grad.addColorStop(0, '#2f9e8a'); grad.addColorStop(1, '#1f7a68');
  g.fillStyle = grad; g.strokeStyle = '#14524a'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - 17, y + 22);
  g.quadraticCurveTo(x - 20, y - 18, x - 11, y - 26);
  g.lineTo(x + 11, y - 26);
  g.quadraticCurveTo(x + 20, y - 18, x + 17, y + 22);
  g.quadraticCurveTo(x, y + 28, x - 17, y + 22);
  g.closePath(); g.fill(); g.stroke();
  // belt + satchel
  g.fillStyle = '#8a5f36';
  g.fillRect(x - 16, y + 4, 32, 7);
  g.fillStyle = '#c98a3d';
  g.beginPath(); g.roundRect(x - 26, y - 2, 15, 18, 4); g.fill();
  g.strokeStyle = '#7a5410'; g.lineWidth = 2.2; g.stroke();
  // arms: left swings, right holds the lantern out
  g.strokeStyle = '#1f7a68'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 14, y - 18);
  g.lineTo(x - 24, y + 2 - step * 0.7);
  g.stroke();
  g.beginPath();
  g.moveTo(x + 14, y - 18);
  g.lineTo(x + 30, y - 4 + Math.sin(time * 2.4) * 2);
  g.stroke();
  // scarf tails flutter behind
  g.fillStyle = '#ff8a3d';
  const flutter = Math.sin(time * 6) * 4 + (p.moving ? 6 : 0);
  g.beginPath();
  g.moveTo(x - 8, y - 24);
  g.quadraticCurveTo(x - 30 - flutter, y - 16, x - 34 - flutter, y + 4);
  g.quadraticCurveTo(x - 20, y - 2, x - 6, y - 10);
  g.closePath(); g.fill();
  // head
  g.fillStyle = '#f6c79a'; g.strokeStyle = '#b87a4a'; g.lineWidth = 2.6;
  g.beginPath(); g.arc(x, y - 40, 16, 0, 7); g.fill(); g.stroke();
  // eyes look toward facing
  const ex = Math.max(-1, Math.min(1, p.faceX)) * 4;
  g.fillStyle = '#2e2a26';
  g.beginPath(); g.arc(x - 6 + ex, y - 40, 2.6, 0, 7); g.fill();
  g.beginPath(); g.arc(x + 6 + ex, y - 40, 2.6, 0, 7); g.fill();
  g.strokeStyle = '#b87a4a'; g.lineWidth = 2.2;
  g.beginPath(); g.arc(x + ex, y - 33, 5, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = 'rgba(255,130,130,0.55)';
  g.beginPath(); g.arc(x - 11 + ex, y - 34, 4.4, 0, 7); g.fill();
  g.beginPath(); g.arc(x + 11 + ex, y - 34, 4.4, 0, 7); g.fill();
  // scarf ring
  g.fillStyle = '#ff8a3d';
  g.beginPath(); g.ellipse(x, y - 25, 15, 7.5, 0, 0, 7); g.fill();
  // wide-brim hat with a star pin
  g.fillStyle = '#e8a83d'; g.strokeStyle = '#a86e14'; g.lineWidth = 2.6;
  g.beginPath(); g.ellipse(x, y - 52, 27, 9, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(x - 15, y - 52);
  g.quadraticCurveTo(x - 13, y - 76, x, y - 77);
  g.quadraticCurveTo(x + 13, y - 76, x + 15, y - 52);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#2f7e8a';
  g.fillRect(x - 15, y - 58, 30, 7);
  g.fillStyle = '#fff3b0';
  g.beginPath(); g.arc(x + 9, y - 54, 3.6, 0, 7); g.fill();
  // the lantern, always lit
  const lx = x + 34, ly = y + 4 + Math.sin(time * 2.4) * 2.4;
  const glowR = 78 + night * 84;
  const glow = g.createRadialGradient(lx, ly, 4, lx, ly, glowR);
  glow.addColorStop(0, `rgba(255,224,140,${0.3 + night * 0.26})`);
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(lx, ly, glowR, 0, 7); g.fill();
  g.strokeStyle = '#5e4630'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(x + 30, y - 4); g.lineTo(lx, ly - 14); g.stroke();
  g.fillStyle = '#ffe98a';
  g.beginPath(); g.roundRect(lx - 8, ly - 12, 16, 22, 4); g.fill(); g.stroke();
  g.fillStyle = '#ff9a3d';
  g.beginPath(); g.arc(lx, ly - 1, 4.6, 0, 7); g.fill();
  g.fillStyle = '#5e4630';
  g.beginPath();
  g.moveTo(lx - 10, ly - 12); g.lineTo(lx, ly - 20); g.lineTo(lx + 10, ly - 12);
  g.closePath(); g.fill();
  nameTag(g, x, y - 96, 'You · Lantern Courier');
}

export function drawVillager(g, v, time) {
  const bob = v.moving ? Math.abs(Math.sin(v.walkPhase)) * 3 : Math.sin(time * 1.8 + v.x) * 1;
  shadow(g, v.x, v.y + 20, 20, 7);
  const x = v.x, y = v.y - bob;
  const step = v.moving ? Math.sin(v.walkPhase) * 8 : 0;
  g.fillStyle = '#4a3a2a';
  g.beginPath(); g.ellipse(x - 8 + step * 0.6, y + 19, 7, 5, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x + 8 - step * 0.6, y + 19, 7, 5, 0, 0, 7); g.fill();
  g.fillStyle = v.color; g.strokeStyle = 'rgba(40,30,20,0.5)'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(x - 15, y + 19);
  g.quadraticCurveTo(x - 18, y - 16, x - 10, y - 23);
  g.lineTo(x + 10, y - 23);
  g.quadraticCurveTo(x + 18, y - 16, x + 15, y + 19);
  g.quadraticCurveTo(x, y + 24, x - 15, y + 19);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = v.color; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 13, y - 15); g.lineTo(x - 21, y + 2 - step * 0.6); g.stroke();
  g.beginPath(); g.moveTo(x + 13, y - 15); g.lineTo(x + 21, y + 2 + step * 0.6); g.stroke();
  g.fillStyle = '#f6c79a'; g.strokeStyle = '#b87a4a'; g.lineWidth = 2.4;
  g.beginPath(); g.arc(x, y - 36, 14.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2e2a26';
  g.beginPath(); g.arc(x - 5, y - 36, 2.3, 0, 7); g.fill();
  g.beginPath(); g.arc(x + 5, y - 36, 2.3, 0, 7); g.fill();
  g.strokeStyle = '#b87a4a'; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y - 30, 4.4, 0.25, Math.PI - 0.25); g.stroke();
  // hat / cap
  g.fillStyle = v.hat;
  g.beginPath(); g.ellipse(x, y - 47, 19, 7, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(x, y - 47, 12, Math.PI, 0); g.closePath(); g.fill();
  nameTag(g, x, y - 74, `${v.name} · ${v.role}`);
}

export function drawAnimal(g, a, time) {
  const { x, y } = a;
  const dir = a.faceX >= 0 ? 1 : -1;
  shadow(g, x, y + 12, 22, 7);
  if (a.kind === 'sheep') {
    g.fillStyle = '#5e4a36';
    for (const lx of [-13, 13]) g.fillRect(x + lx - 3, y + 2, 6, 12);
    g.fillStyle = '#fdfaf2'; g.strokeStyle = '#cfc4ae'; g.lineWidth = 2.4;
    for (const [bx, by, r] of [[-16, -8, 15], [0, -14, 18], [16, -8, 15], [0, -2, 17]]) {
      g.beginPath(); g.arc(x + bx, y + by, r, 0, 7); g.fill(); g.stroke();
    }
    g.fillStyle = '#6e5a44';
    g.beginPath(); g.ellipse(x + dir * 28, y - 12, 10, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(x + dir * 31, y - 14, 2.4, 0, 7); g.fill();
  } else if (a.kind === 'deer') {
    const hop = a.moving ? Math.abs(Math.sin(a.walkPhase)) * 5 : 0;
    g.strokeStyle = '#8a5f36'; g.lineWidth = 5; g.lineCap = 'round';
    for (const lx of [-14, -6, 10, 18]) {
      g.beginPath(); g.moveTo(x + lx, y - 4 - hop); g.lineTo(x + lx, y + 13); g.stroke();
    }
    g.fillStyle = '#b87a4a'; g.strokeStyle = '#8a5a30'; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(x, y - 16 - hop, 27, 16, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fdfaf2';
    for (const [sx, sy] of [[-12, -20], [2, -12], [12, -22]]) {
      g.beginPath(); g.arc(x + sx, y + sy - hop, 3.6, 0, 7); g.fill();
    }
    g.strokeStyle = '#b87a4a'; g.lineWidth = 10;
    g.beginPath();
    g.moveTo(x + dir * 22, y - 22 - hop);
    g.lineTo(x + dir * 34, y - 42 - hop);
    g.stroke();
    g.fillStyle = '#c98a5a';
    g.beginPath(); g.ellipse(x + dir * 40, y - 46 - hop, 11, 8, dir * 0.4, 0, 7); g.fill();
    g.strokeStyle = '#6e4a26'; g.lineWidth = 3.4;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + dir * 36, y - 52 - hop);
      g.quadraticCurveTo(x + dir * (30 + s * 6), y - 72 - hop, x + dir * (24 + s * 12), y - 78 - hop);
      g.stroke();
    }
    g.fillStyle = '#2e2a26';
    g.beginPath(); g.arc(x + dir * 44, y - 48 - hop, 2.4, 0, 7); g.fill();
  } else if (a.kind === 'rabbit') {
    const hop = a.moving ? Math.abs(Math.sin(a.walkPhase * 1.6)) * 9 : 0;
    g.fillStyle = '#e8e2d6'; g.strokeStyle = '#b8ae9c'; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(x, y - 8 - hop, 17, 12, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + dir * 16, y - 16 - hop, 10, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f2c9d4';
    for (const e of [-4, 5]) {
      g.beginPath();
      g.ellipse(x + dir * 14 + e, y - 36 - hop, 4.4, 13, dir * 0.18, 0, 7);
      g.fill();
    }
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(x - dir * 17, y - 12 - hop, 6, 0, 7); g.fill();
    g.fillStyle = '#2e2a26';
    g.beginPath(); g.arc(x + dir * 19, y - 18 - hop, 2.2, 0, 7); g.fill();
  } else if (a.kind === 'duck') {
    const bob = Math.sin(time * 2.2 + x * 0.05) * 2.4;
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(x, y + 8, 26, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#fdfaf2'; g.strokeStyle = '#cfc4ae'; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(x, y - 4 + bob, 20, 12, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + dir * 17, y - 16 + bob, 9.5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ffb84d';
    g.beginPath();
    g.moveTo(x + dir * 24, y - 18 + bob);
    g.lineTo(x + dir * 36, y - 14 + bob);
    g.lineTo(x + dir * 24, y - 11 + bob);
    g.closePath(); g.fill();
    g.fillStyle = '#2e2a26';
    g.beginPath(); g.arc(x + dir * 19, y - 18 + bob, 2.2, 0, 7); g.fill();
  } else if (a.kind === 'goat') {
    g.strokeStyle = '#7a7268'; g.lineWidth = 5; g.lineCap = 'round';
    for (const lx of [-13, 13]) {
      g.beginPath(); g.moveTo(x + lx, y - 2); g.lineTo(x + lx, y + 13); g.stroke();
    }
    g.fillStyle = '#d8d2c6'; g.strokeStyle = '#a89e8c'; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(x, y - 14, 24, 15, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x + dir * 28, y - 30, 11, 9, dir * 0.5, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#8a7a5e'; g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(x + dir * 24, y - 38);
    g.quadraticCurveTo(x + dir * 16, y - 52, x + dir * 8, y - 50);
    g.stroke();
    g.fillStyle = '#2e2a26';
    g.beginPath(); g.arc(x + dir * 32, y - 32, 2.3, 0, 7); g.fill();
  }
}
