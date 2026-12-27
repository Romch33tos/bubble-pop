import { applyTheme } from './theme.js';
import { initDecorativeBubbles } from './bubbles.js';
import { bindInput, update, render, audio } from './game.js';

const btnSound = document.getElementById('btn-sound');
btnSound.textContent = audio.muted ? '🔇' : '🔊';
btnSound.addEventListener('click', () => {
  const muted = audio.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
  if (!muted) audio.playClick();
});

document.querySelectorAll('.theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    audio.playClick();
    applyTheme(btn.getAttribute('data-set-theme'));
  });
});

bindInput();
initDecorativeBubbles();

let lastTimestamp = performance.now();
function gameLoop(timestamp) {
  const dt = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
