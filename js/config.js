export const STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER'
};

export const BUBBLE_PALETTES = [
  { fill: 'rgba(255, 182, 193, 0.40)', stroke: 'rgba(255, 232, 238, 0.88)', glow: '#ffb6c1' },
  { fill: 'rgba(173, 216, 255, 0.40)', stroke: 'rgba(225, 244, 255, 0.88)', glow: '#add8ff' },
  { fill: 'rgba(216, 191, 255, 0.40)', stroke: 'rgba(242, 232, 255, 0.88)', glow: '#d8bfff' },
  { fill: 'rgba(181, 242, 224, 0.40)', stroke: 'rgba(228, 255, 247, 0.88)', glow: '#b5f2e0' },
  { fill: 'rgba(255, 223, 186, 0.42)', stroke: 'rgba(255, 245, 232, 0.90)', glow: '#ffdfba' }
];

export const SPECIAL_META = {
  matryoshka: { icon: '●', fill: 'rgba(255, 204, 188, 0.52)', stroke: '#fff3e0', glow: 'rgba(255, 171, 145, 0.82)' },
  freeze:     { icon: '❄️', fill: 'rgba(161, 232, 255, 0.50)', stroke: '#ffffff', glow: 'rgba(130, 220, 255, 0.72)' },
  double:     { icon: '🌟', fill: 'rgba(255, 230, 148, 0.52)', stroke: '#fff9db', glow: 'rgba(255, 215, 100, 0.78)' },
  heart:      { icon: '💖', fill: 'rgba(255, 175, 204, 0.52)', stroke: '#ffe5ec', glow: 'rgba(255, 140, 180, 0.78)' },
  rainbow:    { icon: '🌈', fill: 'rgba(224, 195, 252, 0.54)', stroke: '#ffffff', glow: 'rgba(210, 170, 255, 0.82)' }
};

export const COMBO_WINDOW = 2.2;
export const FREEZE_DURATION = 5.0;
export const DOUBLE_DURATION = 6.0;
