import { STATES } from './config.js';

export const gameState = {
  state: STATES.MENU,
  score: 0,
  lives: 5,
  elapsedTime: 0,
  spawnTimer: 0,
  comboStreak: 0,
  comboTimer: 0,
  freezeTimer: 0,
  doubleTimer: 0
};

export let bubbles = [];
export let popRings = [];
export let particles = [];
export let floatingTexts = [];
export let rainbowWaves = [];
export let chainQueue = [];

export function setBubbles(v) { bubbles = v; }
export function setPopRings(v) { popRings = v; }
export function setParticles(v) { particles = v; }
export function setFloatingTexts(v) { floatingTexts = v; }
export function setRainbowWaves(v) { rainbowWaves = v; }
export function setChainQueue(v) { chainQueue = v; }
