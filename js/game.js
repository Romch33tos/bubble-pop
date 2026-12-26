window.GameGame = {
  rafId: null,
  spawnAcc: 0,

  start() {
    window.GameState.reset();
    window.GameState.spawnTimer = 0;
    this.spawnAcc = 0;
    window.GameHud.show(true);
    window.GameHud.update();
    window.GameScreens.hideAll();
    window.GameModals.hidePause();
    document.getElementById('frost-overlay').classList.remove('active');
    window.GameState.lastTime = performance.now();
    if (!this.rafId) this.loop(performance.now());
  },

  pause() {
    if (!window.GameState.running || window.GameState.paused) return;
    window.GameState.paused = true;
    window.GameModals.showPause();
  },

  resume() {
    if (!window.GameState.paused) return;
    window.GameState.paused = false;
    window.GameState.lastTime = performance.now();
    window.GameModals.hidePause();
  },

  gameover() {
    if (!window.GameState.running) return;
    window.GameState.running = false;
    window.GameHud.show(false);
    const score = window.GameState.score;
    const prevBest = window.GameStorage.getBestScore();
    const isNew = score > prevBest;
    window.GameStorage.saveRecord(score);
    window.GameModals.showGameover(score, Math.max(score, prevBest), isNew);
  },

  loop(now) {
    this.rafId = requestAnimationFrame(t => this.loop(t));
    const state = window.GameState;
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;

    if (!state.running || state.paused) {
      window.GameCanvas.clear();
      return;
    }

    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0 && state.combo > 0) state.combo = 0;

    if (state.freezeTimer > 0) {
      state.freezeTimer -= dt;
      if (state.freezeTimer <= 0) {
        document.getElementById('frost-overlay').classList.remove('active');
      }
    }
    if (state.doubleTimer > 0) state.doubleTimer -= dt;

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.bubbles.length < window.GameConfig.MAX_BUBBLES) {
      window.GameBubbles.spawn();
      state.spawnTimer = (window.GameConfig.SPAWN_INTERVAL_MIN +
        Math.random() * (window.GameConfig.SPAWN_INTERVAL_MAX - window.GameConfig.SPAWN_INTERVAL_MIN)) / 1000;
    }

    window.GameBubbles.update(dt);
    window.GameParticles.update(dt);
    window.GamePopups.update(dt);

    window.GameCanvas.clear();
    window.GameBubbles.draw(window.GameCanvas.ctx);
    window.GameParticles.draw(window.GameCanvas.ctx);
    window.GamePopups.draw(window.GameCanvas.ctx);

    window.GameHud.update();
  },
};

window.GameGameover = () => window.GameGame.gameover();
