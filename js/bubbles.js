window.GameBubbles = {
  rand(min, max) {
    return Math.random() * (max - min) + min;
  },

  pickType() {
    const r = Math.random();
    if (r < 0.45) return 'normal';
    if (r < 0.60) return 'small';
    if (r < 0.72) return 'matryoshka';
    if (r < 0.82) return 'freeze';
    if (r < 0.91) return 'double';
    if (r < 0.97) return 'heart';
    return 'rainbow';
  },

  spawn() {
    const type = this.pickType();
    const conf = window.GameConfig.BUBBLE_TYPES[type];
    const radius = conf.radius;
    const x = this.rand(radius + 20, window.GameCanvas.width - radius - 20);
    const y = window.GameCanvas.height + radius + 10;

    const bubble = {
      type,
      x,
      y,
      radius,
      speed: conf.speed,
      color: conf.color,
      phase: Math.random() * Math.PI * 2,
    };

    window.GameState.bubbles.push(bubble);
    return bubble;
  },

  update(dt) {
    const state = window.GameState;
    const slow = state.freezeTimer > 0 ? 0.35 : 1;

    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];

      b.y -= b.speed * slow * dt;
      b.x += Math.sin(b.phase + performance.now() * 0.002) * 0.6;
      b.phase += dt * 0.5;

      if (b.y + b.radius < 0) {
        state.bubbles.splice(i, 1);
        if (b.type !== 'small') {
          state.missed++;
          state.lives = Math.max(0, state.lives - 1);
          window.GameHud.update();
          if (state.missed >= window.GameConfig.MAX_MISSED) {
            window.GameGameover && window.GameGameover();
            return;
          }
        }
      }
    }
  },

  drawOne(ctx, b) {
    const grad = ctx.createRadialGradient(
      b.x - b.radius * 0.3,
      b.y - b.radius * 0.3,
      b.radius * 0.1,
      b.x,
      b.y,
      b.radius
    );

    grad.addColorStop(0, b.color[1] || b.color[0]);
    grad.addColorStop(1, b.color[0]);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(
      b.x - b.radius * 0.35,
      b.y - b.radius * 0.35,
      b.radius * 0.22,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const icons = {
      normal: '',
      small: '',
      matryoshka: '🪆',
      freeze: '❄️',
      double: '🌟',
      heart: '💖',
      rainbow: '🌈',
    };

    const icon = icons[b.type];
    if (icon) {
      const fontSize = Math.round(b.radius * 1.1);
      ctx.save();
      ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(icon, b.x, b.y + b.radius * 0.04);
      ctx.restore();
    }
  },

  draw(ctx) {
    for (const b of window.GameState.bubbles) {
      this.drawOne(ctx, b);
    }
  },

  hitTest(x, y) {
    const list = window.GameState.bubbles;

    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      const dx = x - b.x;
      const dy = y - b.y;

      if (dx * dx + dy * dy <= b.radius * b.radius) {
        return i;
      }
    }

    return -1;
  },

  popAt(x, y) {
    const idx = this.hitTest(x, y);

    if (idx === -1) {
      window.GameState.combo = 0;
      window.GameState.comboTimer = 0;
      window.GameHud.update();
      return false;
    }

    const b = window.GameState.bubbles[idx];
    window.GameState.bubbles.splice(idx, 1);

    if (window.GameBubblePop && window.GameBubblePop.handle) {
      window.GameBubblePop.handle(b);
    }

    return true;
  },
};
