const BUBBLE_PALETTES = [
  { fill: 'rgba(255, 182, 193, 0.40)', stroke: 'rgba(255, 232, 238, 0.88)', glow: '#ffb6c1' },
  { fill: 'rgba(173, 216, 255, 0.40)', stroke: 'rgba(225, 244, 255, 0.88)', glow: '#add8ff' },
  { fill: 'rgba(216, 191, 255, 0.40)', stroke: 'rgba(242, 232, 255, 0.88)', glow: '#d8bfff' },
  { fill: 'rgba(181, 242, 224, 0.40)', stroke: 'rgba(228, 255, 247, 0.88)', glow: '#b5f2e0' },
  { fill: 'rgba(255, 223, 186, 0.42)', stroke: 'rgba(255, 245, 232, 0.90)', glow: '#ffdfba' }
];

const SPECIAL_META = {
  matryoshka: { icon: '🪆', fill: 'rgba(255, 204, 188, 0.52)', stroke: '#fff3e0', glow: 'rgba(255, 171, 145, 0.82)' },
  freeze:     { icon: '❄️', fill: 'rgba(161, 232, 255, 0.50)', stroke: '#ffffff', glow: 'rgba(130, 220, 255, 0.72)' },
  double:     { icon: '🌟', fill: 'rgba(255, 230, 148, 0.52)', stroke: '#fff9db', glow: 'rgba(255, 215, 100, 0.78)' },
  heart:      { icon: '💖', fill: 'rgba(255, 175, 204, 0.52)', stroke: '#ffe5ec', glow: 'rgba(255, 140, 180, 0.78)' },
  rainbow:    { icon: '🌈', fill: 'rgba(224, 195, 252, 0.54)', stroke: '#ffffff', glow: 'rgba(210, 170, 255, 0.82)' }
};

function createBubble(isDecorative = false, options = {}) {
  const isMiniChild = Boolean(options.isMiniChild);
  const isMatryoshka = !isDecorative && !isMiniChild && options.forceMatryoshka;

  const isSmall = isMiniChild || (!isMatryoshka && Math.random() < 0.36);
  let radius;
  if (isMatryoshka) {
    radius = 44 + Math.random() * 6;
  } else if (isSmall) {
    radius = 23 + Math.random() * 6;
  } else {
    radius = 33 + Math.random() * 12;
  }

  let specialType = null;
  if (isMatryoshka) {
    specialType = 'matryoshka';
  } else if (!isDecorative && !isMiniChild && Math.random() < 0.20) {
    const types = ['matryoshka', 'freeze', 'double', 'heart', 'rainbow'];
    specialType = types[Math.floor(Math.random() * types.length)];
    if (specialType === 'matryoshka') {
      radius = 44 + Math.random() * 6;
    }
  }

  const palette = specialType
    ? SPECIAL_META[specialType]
    : BUBBLE_PALETTES[Math.floor(Math.random() * BUBBLE_PALETTES.length)];

  const margin = radius + 16;
  const baseX = options.x !== undefined
    ? Math.max(margin, Math.min(width - margin, options.x))
    : margin + Math.random() * Math.max(40, width - margin * 2);

  const difficultyFactor = Math.min(1.85, 1 + elapsedTime * 0.0065 + score * 0.00022);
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

function initDecorativeBubbles() {
  bubbles = [];
  const count = width < 480 ? 11 : 16;
  for (let i = 0; i < count; i++) {
    bubbles.push(createBubble(true));
  }
}

function spawnMatryoshkaChildren(parentX, parentY) {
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

window.createBubble = createBubble;
window.initDecorativeBubbles = initDecorativeBubbles;
window.spawnMatryoshkaChildren = spawnMatryoshkaChildren;
window.BUBBLE_PALETTES = BUBBLE_PALETTES;
window.SPECIAL_META = SPECIAL_META;
