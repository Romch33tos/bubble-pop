const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const audio = new CozyAudio();

const hudEl = document.getElementById('hud');
const scoreEl = document.getElementById('score-display');
const comboBadgeEl = document.getElementById('combo-badge');
const heartsEls = Array.from(document.querySelectorAll('.heart-item'));
const frostOverlay = document.getElementById('frost-overlay');

const boostComboWrap = document.getElementById('boost-combo-wrap');
const boostComboFill = document.getElementById('boost-combo-fill');
const boostFreezeWrap = document.getElementById('boost-freeze-wrap');
const boostFreezeFill = document.getElementById('boost-freeze-fill');
const boostDoubleWrap = document.getElementById('boost-double-wrap');
const boostDoubleFill = document.getElementById('boost-double-fill');

const screenMenu = document.getElementById('screen-menu');
const modalRecords = document.getElementById('modal-records');
const modalHowto = document.getElementById('modal-howto');
const modalPause = document.getElementById('modal-pause');
const screenGameover = document.getElementById('screen-gameover');

const btnSound = document.getElementById('btn-sound');
btnSound.textContent = audio.muted ? '🔇' : '🔊';

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 3);
const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER'
};

let state = STATES.MENU;
let score = 0;
let lives = 5;
let elapsedTime = 0;
let spawnTimer = 0;

let comboStreak = 0;
let comboTimer = 0;
const COMBO_WINDOW = 2.2;

let freezeTimer = 0;
const FREEZE_DURATION = 5.0;
let doubleTimer = 0;
const DOUBLE_DURATION = 6.0;

let bubbles = [];
let popRings = [];
let particles = [];
let floatingTexts = [];
let rainbowWaves = [];
let chainQueue = [];

function getComboMultiplier() {
  if (comboStreak >= 9) return 4;
  if (comboStreak >= 6) return 3;
  if (comboStreak >= 3) return 2;
  return 1;
}

function resetCombo() {
  comboStreak = 0;
  comboTimer = 0;
  updateBoostsUI();
}

function popBubble(bubble, fromChain = false) {
  const idx = bubbles.indexOf(bubble);
  if (idx === -1) return;
  bubbles.splice(idx, 1);

  comboStreak++;
  comboTimer = COMBO_WINDOW;
  const comboMult = getComboMultiplier();
  const doubleMult = doubleTimer > 0 ? 2 : 1;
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
        freezeTimer = FREEZE_DURATION;
        label = `❄️ +${gainedPoints}`;
      } else if (bubble.specialType === 'double') {
        doubleTimer = DOUBLE_DURATION;
        gainedPoints *= 2;
        label = `🌟 +${gainedPoints}`;
      } else if (bubble.specialType === 'heart') {
        if (lives < 5) {
          lives++;
          updateHeartsUI();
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
    audio.playPop(bubble.isSmall, comboStreak);
  }

  score += gainedPoints;
  scoreEl.textContent = score;
  updateBoostsUI();

  spawnPopVisuals(bubble.x, bubble.y, bubble.radius, bubble.palette.glow, label, subLabel);
}

function triggerRainbowWave(originX, originY) {
  rainbowWaves.push({
    x: originX,
    y: originY,
    radius: 10,
    maxRadius: Math.hypot(width, height),
    alpha: 0.85
  });

  const targets = bubbles
    .filter(b => !b.isDecorative && !b.scheduledChain)
    .map(b => ({
      bubble: b,
      dist: Math.hypot(b.x - originX, b.y - originY)
    }))
    .sort((a, b) => a.dist - b.dist);

  targets.forEach((item, index) => {
    item.bubble.scheduledChain = true;
    chainQueue.push({
      delay: Math.min(0.65, 0.045 + index * 0.04),
      bubble: item.bubble
    });
  });
}

function setActiveLayer(layerEl) {
  [screenMenu, modalRecords, modalHowto, modalPause, screenGameover].forEach(el => {
    el.classList.remove('active');
  });
  if (layerEl) {
    layerEl.classList.add('active');
  }
}

function updateHeartsUI() {
  heartsEls.forEach((el, i) => {
    if (i < lives) {
      el.classList.remove('lost');
    } else {
      el.classList.add('lost');
    }
  });
}

function updateBoostsUI() {
  const comboMult = getComboMultiplier();
  if (comboMult > 1 && comboTimer > 0) {
    comboBadgeEl.textContent = `x${comboMult}`;
    comboBadgeEl.classList.add('active');
    boostComboWrap.classList.add('active');
    boostComboFill.style.width = `${Math.max(0, (comboTimer / COMBO_WINDOW) * 100)}%`;
  } else {
    comboBadgeEl.classList.remove('active');
    boostComboWrap.classList.remove('active');
  }

  if (freezeTimer > 0) {
    boostFreezeWrap.classList.add('active');
    boostFreezeFill.style.width = `${Math.max(0, (freezeTimer / FREEZE_DURATION) * 100)}%`;
    frostOverlay.classList.add('active');
  } else {
    boostFreezeWrap.classList.remove('active');
    frostOverlay.classList.remove('active');
  }

  if (doubleTimer > 0) {
    boostDoubleWrap.classList.add('active');
    boostDoubleFill.style.width = `${Math.max(0, (doubleTimer / DOUBLE_DURATION) * 100)}%`;
  } else {
    boostDoubleWrap.classList.remove('active');
  }
}

function startGame() {
  audio.unlock();
  audio.playClick();

  state = STATES.PLAYING;
  score = 0;
  lives = 5;
  elapsedTime = 0;
  spawnTimer = 0.15;
  freezeTimer = 0;
  doubleTimer = 0;
  comboStreak = 0;
  comboTimer = 0;

  bubbles = [];
  popRings = [];
  particles = [];
  floatingTexts = [];
  rainbowWaves = [];
  chainQueue = [];

  for (let i = 0; i < 3; i++) {
    const b = createBubble(false);
    b.y = height - 40 - i * 85;
    bubbles.push(b);
  }

  scoreEl.textContent = '0';
  updateHeartsUI();
  updateBoostsUI();

  setActiveLayer(null);
  hudEl.classList.add('visible');
}

function pauseGame() {
  if (state !== STATES.PLAYING) return;
  state = STATES.PAUSED;
  setActiveLayer(modalPause);
}

function resumeGame() {
  if (state !== STATES.PAUSED) return;
  audio.playClick();
  state = STATES.PLAYING;
  setActiveLayer(null);
}

function goToMenu() {
  audio.playClick();
  state = STATES.MENU;
  freezeTimer = 0;
  doubleTimer = 0;
  comboStreak = 0;
  comboTimer = 0;
  chainQueue = [];
  updateBoostsUI();
  hudEl.classList.remove('visible');
  initDecorativeBubbles();
  setActiveLayer(screenMenu);
}

function triggerGameOver() {
  state = STATES.GAMEOVER;
  freezeTimer = 0;
  doubleTimer = 0;
  comboStreak = 0;
  comboTimer = 0;
  chainQueue = [];
  updateBoostsUI();
  hudEl.classList.remove('visible');

  const { isNewBest, best } = saveRecord(score);
  document.getElementById('final-score').textContent = score;
  document.getElementById('best-score').textContent = best;

  const badge = document.getElementById('new-record-badge');
  if (isNewBest && score > 0) {
    badge.classList.add('visible');
  } else {
    badge.classList.remove('visible');
  }

  setActiveLayer(screenGameover);
}

function renderRecordsModal() {
  const listEl = document.getElementById('records-list');
  const records = getRecords();
  listEl.innerHTML = '';

  if (records.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Пока пусто — сыграй первую партию! ✨</div>`;
    return;
  }

  const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
  records.forEach((val, idx) => {
    const row = document.createElement('div');
    row.className = 'record-row';
    row.innerHTML = `
      <div class="record-rank">
        <span>${medals[idx] || `${idx + 1}.`}</span>
        <span>Место №${idx + 1}</span>
      </div>
      <div class="record-score">${val}</div>
    `;
    listEl.appendChild(row);
  });
}

canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (state !== STATES.PLAYING) return;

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

  if (!hitAny && comboStreak > 0) {
    resetCombo();
  }
});

document.querySelectorAll('.theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    audio.playClick();
    const chosenTheme = btn.getAttribute('data-set-theme');
    applyTheme(chosenTheme);
  });
});

document.getElementById('btn-play').addEventListener('click', startGame);
document.getElementById('btn-play-again').addEventListener('click', startGame);
document.getElementById('btn-restart-pause').addEventListener('click', startGame);

document.getElementById('btn-pause').addEventListener('click', () => {
  audio.playClick();
  pauseGame();
});

document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.getElementById('btn-menu-pause').addEventListener('click', goToMenu);
document.getElementById('btn-menu-over').addEventListener('click', goToMenu);

btnSound.addEventListener('click', () => {
  const muted = audio.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
  if (!muted) audio.playClick();
});

document.getElementById('btn-records').addEventListener('click', () => {
  audio.playClick();
  renderRecordsModal();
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
    if (modalRecords.classList.contains('active')) {
      modalRecords.classList.remove('active');
    } else if (modalHowto.classList.contains('active')) {
      modalHowto.classList.remove('active');
    } else if (state === STATES.PLAYING) {
      pauseGame();
    } else if (state === STATES.PAUSED) {
      resumeGame();
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === STATES.PLAYING) {
    pauseGame();
  }
});

function update(dt) {
  const safeDt = Math.min(dt, 0.05);

  if (state === STATES.PAUSED) return;

  for (let i = popRings.length - 1; i >= 0; i--) {
    const r = popRings[i];
    r.radius += (r.maxRadius - r.radius) * 10 * safeDt;
    r.alpha -= 2.4 * safeDt;
    if (r.alpha <= 0) popRings.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vy += 90 * safeDt;
    p.alpha -= 1.85 * safeDt;
    if (p.alpha <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 55 * safeDt;
    ft.scale = Math.min(1.1, ft.scale + 0.65 * safeDt);
    ft.alpha -= 1.15 * safeDt;
    if (ft.alpha <= 0) floatingTexts.splice(i, 1);
  }

  for (let i = rainbowWaves.length - 1; i >= 0; i--) {
    const rw = rainbowWaves[i];
    rw.radius += 780 * safeDt;
    rw.alpha -= 1.25 * safeDt;
    if (rw.alpha <= 0 || rw.radius >= rw.maxRadius) {
      rainbowWaves.splice(i, 1);
    }
  }

  if (state === STATES.MENU) {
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

  if (state !== STATES.PLAYING) return;

  elapsedTime += safeDt;

  if (comboTimer > 0) {
    comboTimer = Math.max(0, comboTimer - safeDt);
    if (comboTimer === 0) {
      comboStreak = 0;
    }
  }

  if (freezeTimer > 0) {
    freezeTimer = Math.max(0, freezeTimer - safeDt);
  }
  if (doubleTimer > 0) {
    doubleTimer = Math.max(0, doubleTimer - safeDt);
  }
  updateBoostsUI();

  for (let i = chainQueue.length - 1; i >= 0; i--) {
    chainQueue[i].delay -= safeDt;
    if (chainQueue[i].delay <= 0) {
      const target = chainQueue[i].bubble;
      chainQueue.splice(i, 1);
      popBubble(target, true);
    }
  }

  const currentInterval = Math.max(0.30, 0.85 - elapsedTime * 0.0095 - score * 0.00020);
  spawnTimer -= safeDt;
  if (spawnTimer <= 0) {
    bubbles.push(createBubble(false));
    if (Math.random() < 0.28) {
      const extra = createBubble(false);
      extra.y += 28 + Math.random() * 24;
      bubbles.push(extra);
    }
    spawnTimer = currentInterval * (0.8 + Math.random() * 0.35);
  }

  const speedMultiplier = freezeTimer > 0 ? 0.5 : 1.0;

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
        lives = Math.max(0, lives - 1);
        updateHeartsUI();
        if (lives <= 0) {
          triggerGameOver();
          return;
        }
      }
    }
  }
}

function render() {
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

  for (let i = 0; i < bubbles.length; i++) {
    drawBubble(bubbles[i]);
  }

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
    if (p.isStar) {
      drawStarShape(p.x, p.y, 4, p.size * 1.4, p.size * 0.55, '#ffffff', p.alpha);
    } else {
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

let lastTimestamp = performance.now();

function gameLoop(timestamp) {
  const dt = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

window.initDecorativeBubbles = initDecorativeBubbles;

window.gameAPI = {
  initDecorativeBubbles,
  gameLoop
};
