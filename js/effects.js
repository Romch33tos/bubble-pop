import { ctx } from './canvas.js';
import { particles, popRings, floatingTexts, rainbowWaves } from './state.js';

export function spawnPopVisuals(x, y, radius, color, labelText, subLabelText = '') {
  popRings.push({
    x, y,
    radius: radius * 0.7,
    maxRadius: radius * 1.68,
    alpha: 0.78,
    color
  });

  const count = 6 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
    const speed = 75 + Math.random() * 115;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 3.5,
      alpha: 1,
      isStar: i % 2 === 0,
      color
    });
  }

  if (labelText) {
    floatingTexts.push({
      x, y: y - 6,
      text: labelText,
      subText: subLabelText,
      alpha: 1,
      scale: 0.85
    });
  }
}

export function drawStarShape(x, y, spikes, outerR, innerR, color, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.beginPath();
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.moveTo(x, y - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(x + Math.cos(rot) * innerR, y + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawMatryoshkaIcon(cx, cy, r) {
  ctx.save();

  const bodyW = r * 0.62;
  const bodyH = r * 0.72;
  const bodyY = cy + r * 0.08;

  const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  grad.addColorStop(0, '#ffe3d0');
  grad.addColorStop(1, '#ff9e7d');

  ctx.beginPath();
  ctx.ellipse(cx, bodyY, bodyW, bodyH, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff3e0';
  ctx.stroke();

  const headR = r * 0.34;
  const headY = cy - r * 0.42;

  ctx.beginPath();
  ctx.arc(cx, headY, headR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, bodyY + bodyH * 0.15, bodyW * 0.55, bodyH * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe082';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, headY + headR * 0.15, headR * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#fff5e6';
  ctx.fill();

  ctx.fillStyle = '#5d3a2a';
  ctx.beginPath();
  ctx.arc(cx - headR * 0.28, headY + headR * 0.1, headR * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + headR * 0.28, headY + headR * 0.1, headR * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, headY + headR * 0.38, headR * 0.16, 0, Math.PI);
  ctx.strokeStyle = '#c96a5a';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

export function drawBubble(b, doubleTimer) {
  const pulse = 1 + Math.sin(b.pulsePhase) * 0.035;
  const r = b.radius * pulse;

  ctx.save();

  if (b.specialType) {
    ctx.shadowColor = b.palette.glow;
    ctx.shadowBlur = 18;
  } else if (doubleTimer > 0 && !b.isDecorative) {
    ctx.shadowColor = 'rgba(255, 215, 90, 0.7)';
    ctx.shadowBlur = 14;
  }

  const grad = ctx.createRadialGradient(b.x - r * 0.3, b.y - r * 0.3, r * 0.1, b.x, b.y, r);

  if (doubleTimer > 0 && !b.specialType && !b.isDecorative) {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.65, 'rgba(255, 224, 130, 0.38)');
    grad.addColorStop(1, 'rgba(255, 193, 7, 0.55)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.54)');
    grad.addColorStop(0.68, b.palette.fill);
    grad.addColorStop(1, b.palette.stroke);
  }

  ctx.beginPath();
  ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = b.specialType ? 2.2 : 1.6;
  ctx.strokeStyle = (doubleTimer > 0 && !b.specialType && !b.isDecorative)
    ? 'rgba(255, 243, 190, 0.92)'
    : b.palette.stroke;
  ctx.stroke();

  if (b.specialType === 'matryoshka') {
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.68, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(b.x, b.y, r * 0.72, Math.PI * 1.12, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.lineWidth = Math.max(2, r * 0.085);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(b.x + r * 0.42, b.y + r * 0.42, r * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fill();

  if (b.specialType === 'matryoshka') {
    drawMatryoshkaIcon(b.x, b.y, r);
  } else if (b.specialType) {
    ctx.font = `${Math.round(r * 0.88)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.palette.icon, b.x, b.y + 1);
  }

  ctx.restore();
}Ы
