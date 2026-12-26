window.GameHud = {
  els: {},

  init() {
    this.els = {
      hud: document.getElementById('hud'),
      score: document.getElementById('score-display'),
      combo: document.getElementById('combo-badge'),
      hearts: document.getElementById('hearts-container'),
      comboWrap: document.getElementById('boost-combo-wrap'),
      comboFill: document.getElementById('boost-combo-fill'),
      freezeWrap: document.getElementById('boost-freeze-wrap'),
      freezeFill: document.getElementById('boost-freeze-fill'),
      doubleWrap: document.getElementById('boost-double-wrap'),
      doubleFill: document.getElementById('boost-double-fill'),
    };
  },

  show(visible) {
    this.els.hud.classList.toggle('visible', visible);
  },

  update() {
    const s = window.GameState;
    this.els.score.textContent = s.score;

    if (s.combo >= 2) {
      const mult = Math.min(
        window.GameConfig.COMBO_MAX_MULT,
        1 + Math.floor((s.combo - 1) / 3)
      );
      this.els.combo.textContent = 'x' + mult;
      this.els.combo.classList.add('active');
    } else {
      this.els.combo.classList.remove('active');
    }

    const hearts = this.els.hearts.querySelectorAll('.heart-item');
    hearts.forEach((h, i) => {
      h.classList.toggle('lost', i >= s.lives);
    });

    this.updateBoost(this.els.comboWrap, this.els.comboFill, s.comboTimer / (window.GameConfig.COMBO_TIMEOUT / 1000));
    this.updateBoost(this.els.freezeWrap, this.els.freezeFill, s.freezeTimer / (window.GameConfig.BOOST_DURATION / 1000));
    this.updateBoost(this.els.doubleWrap, this.els.doubleFill, s.doubleTimer / (window.GameConfig.BOOST_DURATION / 1000));
  },

  updateBoost(wrap, fill, ratio) {
    if (ratio > 0) {
      wrap.classList.add('active');
      fill.style.width = Math.max(0, Math.min(1, ratio)) * 100 + '%';
    } else {
      wrap.classList.remove('active');
    }
  },
};
