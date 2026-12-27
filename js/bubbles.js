import { BUBBLE_PALETTES, SPECIAL_META } from './config.js';
import { width, height } from './canvas.js';
import { gameState, bubbles, setBubbles } from './state.js';

export function createBubble(isDecorative = false, options = {}) {
  const isMiniChild = Boolean(options.isMiniChild);
  const isMatryoshka = !isDecorative && !isMiniChild && options.forceMatryoshka;

  const isSmall = isMiniChild || (!isMatryoshka && Math.random() < 0.36);
  let radius;
  if (isMatryoshka) radius = 44 + Math.random() * 6;
  else if (isSmall) radius = 23 + Math.random() * 6;
  else radius = 33 + Math.random() * 12;

  let specialType = null;
  if (isMatryoshka) specialType = 'matryoshka';
  else if (!isDecorative && !isMiniChild && Math.random() < 0.20) {
    const types = ['matryoshka', 'freeze', 'double', 'heart', 'rainbow'];
    specialType = types[Math.floor(Math.random() * types.length)];
    if (specialType === 'matryoshka') radius = 44 + Math.random() * 6;
  }

  const palette = specialType
    ? SPECIAL_META[specialType]
    : BUBBLE_PALETTES[Math.floor(Math.random() * BUBBLE_PALETTES.length)];

  const margin = radius + 16;
  const baseX = options.x !== undefined
    ? Math.max(margin, Math.min(width - margin, options.x))
    : margin + Math.random() * Math.max(40, width - margin * 2);

  const difficultyFactor = Math.min(1.85, 1 + gameState.elapsedTime * 0.0065 + gameState.score * 0.00022);
  const sizeSpeedBonus = specialType === 'matryoshka' ? 0.85 : (isSmall ? 1.24 : 0.95);
  const baseSpeed = (isDecorative ? 38 : 78) * sizeSpeedBonus * difficultyFactor * (0.9 + Math.random() * 0.22);

  let points = isSmall ? 25 : 10;
  if (specialType === 'matryoshka') points = 30;

  return {
    x: baseX,
    baseX,
    y: options.y !== undefined ? options.y : (isDecorative ? Math.random() * height : height + radius + 12),
    radius,
    isSmall,
    isMiniChild,
    points,
    specialType,
    palette,
    speedY: baseSpeed,
    swayAmp: isMiniChild ? 18 + Math.random() * 12 : 12 + Math.random() * 18,
    swayFreq: 1.1 + Math.random() * 1.1,
    swayPhase: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
    isDecorative,
    scheduledChain: false
  };
}

export function initDecorativeBubbles() {
  const count = width < 480 ? 11 : 16;
  const arr = [];
  for (let i = 0; i < count; i++) arr.push(createBubble(true));
  setBubbles(arr);
}

export function spawnMatryoshkaChildren(parentX, parentY) {
  const offsets = [-36, 0, 36];
  offsets.forEach((dx, idx) => {
    const child = createBubble(false, {
      isMiniChild: true,
      x: parentX + dx,
      y: parentY + (idx === 1 ? -14 : 8)
    });
    bubbles.push(child);
  });
}
