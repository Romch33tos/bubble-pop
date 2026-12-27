export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 90 * dt;
    p.alpha -= 1.85 * dt;
    if (p.alpha <= 0) particles.splice(i, 1);
  }
}

export function updatePopRings(popRings, dt) {
  for (let i = popRings.length - 1; i >= 0; i--) {
    const r = popRings[i];
    r.radius += (r.maxRadius - r.radius) * 10 * dt;
    r.alpha -= 2.4 * dt;
    if (r.alpha <= 0) popRings.splice(i, 1);
  }
}

export function updateFloatingTexts(floatingTexts, dt) {
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 55 * dt;
    ft.scale = Math.min(1.1, ft.scale + 0.65 * dt);
    ft.alpha -= 1.15 * dt;
    if (ft.alpha <= 0) floatingTexts.splice(i, 1);
  }
}

export function updateRainbowWaves(rainbowWaves, dt) {
  for (let i = rainbowWaves.length - 1; i >= 0; i--) {
    const rw = rainbowWaves[i];
    rw.radius += 780 * dt;
    rw.alpha -= 1.25 * dt;
    if (rw.alpha <= 0 || rw.radius >= rw.maxRadius) rainbowWaves.splice(i, 1);
  }
}
