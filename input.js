// Keyboard + mouse input. Keys are tracked as a set; one-shot presses are
// queued so the game loop can consume them exactly once.
import { unlockAudio } from './audio.js';

export const keys = new Set();
const pressedQueue = [];
export const mouse = { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 };

export function wasPressed(code) {
  const i = pressedQueue.indexOf(code);
  if (i >= 0) {
    pressedQueue.splice(i, 1);
    return true;
  }
  return false;
}

export function clearPresses() {
  pressedQueue.length = 0;
  mouse.clicked = false;
}

export function axis() {
  let x = 0, y = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
  if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
  return { x, y };
}

export function sprinting() {
  return keys.has('ShiftLeft') || keys.has('ShiftRight');
}

export function attachInput(canvas, toLogical) {
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) pressedQueue.push(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    mouse.x = p.x; mouse.y = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toLogical(e);
    mouse.x = p.x; mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    mouse.clickX = p.x; mouse.clickY = p.y;
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });
}
