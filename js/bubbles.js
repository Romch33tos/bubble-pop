window.GameBubbles = {
  rand(min, max) { return Math.random() * (max - min) + min; },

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
    const cfg = window.GameConfig.BUBBLE_TYPES[this.pickType()];
    const type = this.pickType();
    const conf = window.GameConfig.BUBBLE_TYPES[type];
    const radius = conf.radius;
    const x = this.rand(radius + 20, window.GameCanvas.width - radius - 20);
    const y = window.GameCanvas.height + radius + 10;
    window.GameState.bubbles.push({
      type, x, y, radius,
      speed: conf.speed,
      color: conf.color,
      popped: false,
      phase: Math.random() * Math.PI * 2,
      children: [],
    });
  },

  update(dt) {
    const state = window.GameState;
    const slow = state.freezeTimer > 0 ? 0.35 : 1;
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.y -= b.speed * slow * dt;
      b.x += Math.sin(b.phase + performance.now() * 0.002) * 0.6;
      b.phase += dt * 0.5;
      if (b.y + b.radius < -20) {
        state.bubbles.splice(i, 1);
        if (b.type !== 'small') {
          state.missed++;
          if (state.missed >= window.GameConfig.MAX_MISSED) {
            window.GameGameover && window.GameGameover();
          }
        }
      }
    }
  },

  drawOne(ctx, b) {
    const grad = ctx.createRadialGradient(
      b.x - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.1,
      b.x, b.y, b.radius
    );
    grad.addColorStop(0, b.color[1] || b.color[0]);
    grad.addColorStop(1, b.color[0]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(b.x - b.radius * 0.35, b.y - b.radius * 0.35, b.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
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
      return false;
    }
    const b = window.GameState.bubbles[idx];
    window.GameState.bubbles.splice(idx, 1);
    window.GameBubblePop.handle(b);
    return true;
  },
};
