export const hudEl = document.getElementById('hud');
export const scoreEl = document.getElementById('score-display');
export const comboBadgeEl = document.getElementById('combo-badge');
export const heartsEls = Array.from(document.querySelectorAll('.heart-item'));
export const frostOverlay = document.getElementById('frost-overlay');

export const boostComboWrap = document.getElementById('boost-combo-wrap');
export const boostComboFill = document.getElementById('boost-combo-fill');
export const boostFreezeWrap = document.getElementById('boost-freeze-wrap');
export const boostFreezeFill = document.getElementById('boost-freeze-fill');
export const boostDoubleWrap = document.getElementById('boost-double-wrap');
export const boostDoubleFill = document.getElementById('boost-double-fill');

export function updateHeartsUI(lives) {
  heartsEls.forEach((el, i) => {
    if (i < lives) el.classList.remove('lost');
    else el.classList.add('lost');
  });
}

export function getComboMultiplier(comboStreak) {
  if (comboStreak >= 9) return 4;
  if (comboStreak >= 6) return 3;
  if (comboStreak >= 3) return 2;
  return 1;
}

export function updateBoostsUI(comboStreak, comboTimer, comboWindow, freezeTimer, freezeDuration, doubleTimer, doubleDuration) {
  const comboMult = getComboMultiplier(comboStreak);
  if (comboMult > 1 && comboTimer > 0) {
    comboBadgeEl.textContent = `x${comboMult}`;
    comboBadgeEl.classList.add('active');
    boostComboWrap.classList.add('active');
    boostComboFill.style.width = `${Math.max(0, (comboTimer / comboWindow) * 100)}%`;
  } else {
    comboBadgeEl.classList.remove('active');
    boostComboWrap.classList.remove('active');
  }

  if (freezeTimer > 0) {
    boostFreezeWrap.classList.add('active');
    boostFreezeFill.style.width = `${Math.max(0, (freezeTimer / freezeDuration) * 100)}%`;
    frostOverlay.classList.add('active');
  } else {
    boostFreezeWrap.classList.remove('active');
    frostOverlay.classList.remove('active');
  }

  if (doubleTimer > 0) {
    boostDoubleWrap.classList.add('active');
    boostDoubleFill.style.width = `${Math.max(0, (doubleTimer / doubleDuration) * 100)}%`;
  } else {
    boostDoubleWrap.classList.remove('active');
  }
}
