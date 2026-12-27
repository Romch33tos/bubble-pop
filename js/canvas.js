export const canvas = document.getElementById('game-canvas');
export const ctx = canvas.getContext('2d');

export let width = window.innerWidth;
export let height = window.innerHeight;
export let dpr = Math.min(window.devicePixelRatio || 1, 3);

export function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

export const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
