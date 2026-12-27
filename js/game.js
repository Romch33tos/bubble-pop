import { STATES, COMBO_WINDOW, FREEZE_DURATION, DOUBLE_DURATION } from './config.js';
import { canvas, ctx, width, height, isTouchDevice } from './canvas.js';
import { gameState, bubbles, popRings, particles, floatingTexts, rainbowWaves, chainQueue, setBubbles, setPopRings, setParticles, setFloatingTexts, setRainbowWaves, setChainQueue } from './state.js';
import { CozyAudio } from './audio.js';
import { createBubble, initDecorativeBubbles, spawnMatryoshkaChildren } from './bubbles.js';
import { spawnPopVisuals, drawBubble, drawStarShape } from './effects.js';
import { updateHeartsUI, updateBoostsUI, hudEl, scoreEl } from './hud.js';
import { modalPause, screenGameover, setActiveLayer } from './modals.js';
import { screenMenu } from './screens.js';
import { saveRecord, getRecords } from './storage.js';
import { renderRecordsModal } from './modals.js';
import { updateParticles, updatePopRings, updateFloatingTexts, updateRainbowWaves } from './particles.js';

export const audio = new CozyAudio();

export function getComboMultiplier() {
  return gameState.comboStreak >= 9 ? 4
       : gameState.comboStreak >= 6 ? 3
       : gameState.comboStreak >= 3 ? 2 : 1;
}

export function resetCombo() {
  gameState.comboStreak = 0;
  gameState.comboTimer = 0;
  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );
}

export function popBubble(bubble) {
  const idx = bubbles.indexOf(bubble);
  if (idx === -1) return;
  bubbles.splice(idx, 1);

  gameState.comboStreak++;
  gameState.comboTimer = COMBO_WINDOW;
  const comboMult = getComboMultiplier();
  const doubleMult = gameState.doubleTimer > 0 ? 2 : 1;
  const totalMult = comboMult * doubleMult;

  let gainedPoints = bubble.points * totalMult;
  let label = `+${gainedPoints}`;
  let subLabel = comboMult > 1 ? `Комбо x${comboMult}!` : '';

  if (bubble.specialType) {
    if (bubble.specialType === 'matryoshka') {
      audio.playMatryoshka();
      spawnMatryoshkaChildren(bubble.x, bubble.y);
      label = `🪆 +${gainedPoints}`;
    } else {
      audio.playBonus(bubble.specialType);
      if (bubble.specialType === 'freeze') {
        gameState.freezeTimer = FREEZE_DURATION;
        label = `❄️ +${gainedPoints}`;
      } else if (bubble.specialType === 'double') {
        gameState.doubleTimer = DOUBLE_DURATION;
        gainedPoints *= 2;
        label = `🌟 +${gainedPoints}`;
      } else if (bubble.specialType === 'heart') {
        if (gameState.lives < 5) {
          gameState.lives++;
          updateHeartsUI(gameState.lives);
          label = `💖 +1 жизнь`;
        } else {
          const bonusPts = 50 * totalMult;
          gainedPoints += bonusPts;
          label = `💖 +${gainedPoints}`;
        }
      } else if (bubble.specialType === 'rainbow') {
        label = `🌈 +${gainedPoints}`;
        triggerRainbowWave(bubble.x, bubble.y);
      }
    }
  } else {
    audio.playPop(bubble.isSmall, gameState.comboStreak);
  }

  gameState.score += gainedPoints;
  scoreEl.textContent = gameState.score;
  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );

  spawnPopVisuals(bubble.x, bubble.y, bubble.radius, bubble.palette.glow, label, subLabel);
}

export function triggerRainbowWave(originX, originY) {
  rainbowWaves.push({
    x: originX, y: originY,
    radius: 10,
    maxRadius: Math.hypot(width, height),
    alpha: 0.85
  });

  const targets = bubbles
    .filter(b => !b.isDecorative && !b.scheduledChain)
    .map(b => ({ bubble: b, dist: Math.hypot(b.x - originX, b.y - originY) }))
    .sort((a, b) => a.dist - b.dist);

  targets.forEach((item, index) => {
    item.bubble.scheduledChain = true;
    chainQueue.push({
      delay: Math.min(0.65, 0.045 + index * 0.04),
      bubble: item.bubble
    });
  });
}

export function startGame() {
  audio.unlock();
  audio.playClick();

  gameState.state = STATES.PLAYING;
  gameState.score = 0;
  gameState.lives = 5;
  gameState.elapsedTime = 0;
  gameState.spawnTimer = 0.15;
  gameState.freezeTimer = 0;
  gameState.doubleTimer = 0;
  gameState.comboStreak = 0;
  gameState.comboTimer = 0;

  setBubbles([]);
  setPopRings([]);
  setParticles([]);
  setFloatingTexts([]);
  setRainbowWaves([]);
  setChainQueue([]);

  for (let i = 0; i < 3; i++) {
    const b = createBubble(false);
    b.y = height - 40 - i * 85;
    bubbles.push(b);
  }

  scoreEl.textContent = '0';
  updateHeartsUI(gameState.lives);
  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );

  setActiveLayer(null, [screenMenu, modalRecords, modalHowto, modalPause, screenGameover]);
  hudEl.classList.add('visible');
}

export function pauseGame() {
  if (gameState.state !== STATES.PLAYING) return;
  gameState.state = STATES.PAUSED;
  setActiveLayer(modalPause, [screenMenu, modalRecords, modalHowto, modalPause, screenGameover]);
}

export function resumeGame() {
  if (gameState.state !== STATES.PAUSED) return;
  audio.playClick();
  gameState.state = STATES.PLAYING;
  setActiveLayer(null, [screenMenu, modalRecords, modalHowto, modalPause, screenGameover]);
}

export function goToMenu() {
  audio.playClick();
  gameState.state = STATES.MENU;
  gameState.freezeTimer = 0;
  gameState.doubleTimer = 0;
  gameState.comboStreak = 0;
  gameState.comboTimer = 0;
  setChainQueue([]);
  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );
  hudEl.classList.remove('visible');
  initDecorativeBubbles();
  setActiveLayer(screenMenu, [screenMenu, modalRecords, modalHowto, modalPause, screenGameover]);
}

export function triggerGameOver() {
  gameState.state = STATES.GAMEOVER;
  gameState.freezeTimer = 0;
  gameState.doubleTimer = 0;
  gameState.comboStreak = 0;
  gameState.comboTimer = 0;
  setChainQueue([]);
  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );
  hudEl.classList.remove('visible');

  const { isNewBest, best } = saveRecord(gameState.score);
  document.getElementById('final-score').textContent = gameState.score;
  document.getElementById('best-score').textContent = best;

  const badge = document.getElementById('new-record-badge');
  if (isNewBest && gameState.score > 0) badge.classList.add('visible');
  else badge.classList.remove('visible');

  setActiveLayer(screenGameover, [screenMenu, modalRecords, modalHowto, modalPause, screenGameover]);
}

export function update(dt) {
  const safeDt = Math.min(dt, 0.05);
  if (gameState.state === STATES.PAUSED) return;

  updatePopRings(popRings, safeDt);
  updateParticles(particles, safeDt);
  updateFloatingTexts(floatingTexts, safeDt);
  updateRainbowWaves(rainbowWaves, safeDt);

  if (gameState.state === STATES.MENU) {
    bubbles.forEach(b => {
      b.y -= b.speedY * safeDt;
      b.swayPhase += b.swayFreq * safeDt;
      b.pulsePhase += 2.2 * safeDt;
      b.x = b.baseX + Math.sin(b.swayPhase) * b.swayAmp;

      if (b.y < -b.radius - 20) {
        b.y = height + b.radius + 20;
        b.baseX = b.radius + 16 + Math.random() * Math.max(40, width - (b.radius + 16) * 2);
      }
    });
    return;
  }

  if (gameState.state !== STATES.PLAYING) return;

  gameState.elapsedTime += safeDt;

  if (gameState.comboTimer > 0) {
    gameState.comboTimer = Math.max(0, gameState.comboTimer - safeDt);
    if (gameState.comboTimer === 0) gameState.comboStreak = 0;
  }
  if (gameState.freezeTimer > 0) gameState.freezeTimer = Math.max(0, gameState.freezeTimer - safeDt);
  if (gameState.doubleTimer > 0) gameState.doubleTimer = Math.max(0, gameState.doubleTimer - safeDt);

  updateBoostsUI(
    gameState.comboStreak, gameState.comboTimer, COMBO_WINDOW,
    gameState.freezeTimer, FREEZE_DURATION,
    gameState.doubleTimer, DOUBLE_DURATION
  );

  for (let i = chainQueue.length - 1; i >= 0; i--) {
    chainQueue[i].delay -= safeDt;
    if (chainQueue[i].delay <= 0) {
      const target = chainQueue[i].bubble;
      chainQueue.splice(i, 1);
      popBubble(target);
    }
  }

  const currentInterval = Math.max(0.30, 0.85 - gameState.elapsedTime * 0.0095 - gameState.score * 0.00020);
  gameState.spawnTimer -= safeDt;
  if (gameState.spawnTimer <= 0) {
    bubbles.push(createBubble(false));
    if (Math.random() < 0.28) {
      const extra = createBubble(false);
      extra.y += 28 + Math.random() * 24;
      bubbles.push(extra);
    }
    gameState.spawnTimer = currentInterval * (0.8 + Math.random() * 0.35);
  }

  const speedMultiplier = gameState.freezeTimer > 0 ? 0.5 : 1.0;

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.y -= b.speedY * speedMultiplier * safeDt;
    b.swayPhase += b.swayFreq * speedMultiplier * safeDt;
    b.pulsePhase += 2.6 * safeDt;

    const rawX = b.baseX + Math.sin(b.swayPhase) * b.swayAmp;
    b.x = Math.max(b.radius + 8, Math.min(width - b.radius - 8, rawX));

    if (b.y < -b.radius - 10) {
      bubbles.splice(i, 1);
      if (!b.isDecorative) {
        audio.playMiss();
        resetCombo();
        gameState.lives = Math.max(0, gameState.lives - 1);
        updateHeartsUI(gameState.lives);
        if (gameState.lives <= 0) {
          triggerGameOver();
          return;
        }
      }
    }
  }
}

export function render() {
  ctx.clearRect(0, 0, width, height);

  rainbowWaves.forEach(rw => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(rw.x, rw.y, rw.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, rw.alpha)})`;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  });

  for (let i = 0; i < bubbles.length; i++) drawBubble(bubbles[i], gameState.doubleTimer);

  popRings.forEach(r => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = Math.max(0, r.alpha);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  });

  particles.forEach(p => {
    if (p.isStar) drawStarShape(p.x, p.y, 4, p.size * 1.4, p.size * 0.55, '#ffffff', p.alpha);
    else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }
  });

  floatingTexts.forEach(ft => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.font = `800 ${Math.round(20 * ft.scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(45, 38, 65, 0.35)';
    ctx.shadowBlur = 8;
    ctx.fillText(ft.text, ft.x, ft.y);
    if (ft.subText) {
      ctx.font = `700 ${Math.round(13 * ft.scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      ctx.fillStyle = '#ffe5ec';
      ctx.fillText(ft.subText, ft.x, ft.y + 20);
    }
    ctx.restore();
  });
}

export function bindInput() {
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (gameState.state !== STATES.PLAYING) return;

    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const touchPadding = isTouchDevice ? 14 : 6;
    let hitAny = false;

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (b.isDecorative) continue;
      const extraHit = b.isSmall ? touchPadding + 4 : touchPadding;
      const dist = Math.hypot(px - b.x, py - b.y);
      if (dist <= b.radius + extraHit) {
        popBubble(b);
        hitAny = true;
        break;
      }
    }
    if (!hitAny && gameState.comboStreak > 0) resetCombo();
  });

  document.getElementById('btn-play').addEventListener('click', startGame);
  document.getElementById('btn-play-again').addEventListener('click', startGame);
  document.getElementById('btn-restart-pause').addEventListener('click', startGame);
  document.getElementById('btn-pause').addEventListener('click', () => { audio.playClick(); pauseGame(); });
  document.getElementById('btn-resume').addEventListener('click', resumeGame);
  document.getElementById('btn-menu-pause').addEventListener('click', goToMenu);
  document.getElementById('btn-menu-over').addEventListener('click', goToMenu);

  document.getElementById('btn-records').addEventListener('click', () => {
    audio.playClick();
    renderRecordsModal(getRecords());
    modalRecords.classList.add('active');
  });

  document.getElementById('btn-howto').addEventListener('click', () => {
    audio.playClick();
    modalHowto.classList.add('active');
  });

  document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      audio.playClick();
      const targetId = btn.getAttribute('data-close');
      document.getElementById(targetId).classList.remove('active');
    });
  });

  [modalRecords, modalHowto].forEach(modal => {
    modal.addEventListener('pointerdown', (e) => {
      if (e.target === modal) {
        audio.playClick();
        modal.classList.remove('active');
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalRecords.classList.contains('active')) modalRecords.classList.remove('active');
      else if (modalHowto.classList.contains('active')) modalHowto.classList.remove('active');
      else if (gameState.state === STATES.PLAYING) pauseGame();
      else if (gameState.state === STATES.PAUSED) resumeGame();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState.state === STATES.PLAYING) pauseGame();
  });
}
