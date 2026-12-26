window.GameParticles = {
  spawn(x, y, color) {
    const count = window.GameConfig.PARTICLE_COUNT;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 2 + Math.random() * 4;
      window.GameState.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        radius: 2 + Math.random() * 3,
        color,
      });
    }
  },

  update(dt) {
    const list = window.GameState.particles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.vy += 0.12;
      p.life -= dt * 1.6;
      if (p.life <= 0) list.splice(i, 1);
    }
  },

  draw(ctx) {
    const list = window.GameState.particles;
    for (const p of list) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};
