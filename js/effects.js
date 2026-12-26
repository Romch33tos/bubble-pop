window.GameBubblePop = {
  handle(b) {
    const s = window.GameState;
    const cfg = window.GameConfig.BUBBLE_TYPES[b.type];
    s.combo++;
    s.comboTimer = window.GameConfig.COMBO_TIMEOUT / 1000;

    const mult = Math.min(
      window.GameConfig.COMBO_MAX_MULT,
      1 + Math.floor((s.combo - 1) / 3)
    );
    const doubleMult = s.doubleTimer > 0 ? 2 : 1;
    const gained = cfg.score * mult * doubleMult;
    s.score += gained;

    window.GameParticles.spawn(b.x, b.y, b.color[0]);
    window.GamePopups.show(b.x, b.y, `+${gained}`);

    if (window.GameState.audio) {
      window.GameState.audio.playPop(b.type === 'small', s.combo);
    }

    switch (b.type) {
      case 'matryoshka':
        for (let i = 0; i < 3; i++) {
          const conf = window.GameConfig.BUBBLE_TYPES.small;
          s.bubbles.push({
            type: 'small',
            x: b.x + (Math.random() - 0.5) * b.radius,
            y: b.y,
            radius: conf.radius,
            speed: conf.speed * 1.5,
            color: conf.color,
            phase: Math.random() * Math.PI * 2,
          });
        }
        break;
      case 'freeze':
        s.freezeTimer = window.GameConfig.BOOST_DURATION / 1000;
        document.getElementById('frost-overlay').classList.add('active');
        break;
      case 'double':
        s.doubleTimer = window.GameConfig.BOOST_DURATION / 1000;
        break;
      case 'heart':
        if (s.lives < window.GameConfig.MAX_LIVES) s.lives++;
        break;
      case 'rainbow':
        this.rainbow(b);
        break;
    }

    window.GameHud.update();
  },

  rainbow(origin) {
    const s = window.GameState;
    const list = [...s.bubbles];
    for (const b of list) {
      if (b === origin) continue;
      const cfg = window.GameConfig.BUBBLE_TYPES[b.type];
      s.score += cfg.score;
      window.GameParticles.spawn(b.x, b.y, b.color[0]);
    }
    s.bubbles = [];
  },
};

window.GamePopups = {
  show(x, y, text) {
    window.GameState.popups.push({ x, y, text, life: 1 });
  },

  update(dt) {
    const list = window.GameState.popups;
    for (let i = list.length - 1; i >= 0; i--) {
      list[i].y -= 40 * dt;
      list[i].life -= dt * 1.2;
      if (list[i].life <= 0) list.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    for (const p of window.GameState.popups) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(70,63,87,0.6)';
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  },
};
