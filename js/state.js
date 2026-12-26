window.GameState = {
  running: false,
  paused: false,
  score: 0,
  combo: 0,
  comboTimer: 0,
  lives: 5,
  missed: 0,
  freezeTimer: 0,
  doubleTimer: 0,
  comboBoostTimer: 0,
  lastTime: 0,
  spawnTimer: 0,
  bubbles: [],
  particles: [],
  popups: [],
  audio: null,

  reset() {
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.lives = window.GameConfig.MAX_LIVES;
    this.missed = 0;
    this.freezeTimer = 0;
    this.doubleTimer = 0;
    this.comboBoostTimer = 0;
    this.spawnTimer = 0;
    this.bubbles = [];
    this.particles = [];
    this.popups = [];
    this.running = true;
    this.paused = false;
  },
};
