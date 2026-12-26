window.CozyAudio = class CozyAudio {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('cozy_bubbles_muted') === '1';
    this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    this.stepIndex = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('cozy_bubbles_muted', this.muted ? '1' : '0');
    if (!this.muted) this.unlock();
    return this.muted;
  }

  playPop(isSmall, comboCount = 1) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const comboOffset = Math.min(3, Math.floor((comboCount - 1) / 2));
    const baseIdx = Math.min(
      this.pentatonic.length - 1,
      (isSmall ? 3 : 0) + (this.stepIndex % 4) + comboOffset
    );
    this.stepIndex++;
    const noteFreq = this.pentatonic[baseIdx];

    const oscMain = this.ctx.createOscillator();
    const gainMain = this.ctx.createGain();

    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(noteFreq * 0.72, now);
    oscMain.frequency.exponentialRampToValueAtTime(noteFreq * 1.18, now + 0.065);
    oscMain.frequency.exponentialRampToValueAtTime(noteFreq, now + 0.14);

    gainMain.gain.setValueAtTime(0.001, now);
    gainMain.gain.linearRampToValueAtTime(0.20, now + 0.012);
    gainMain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    oscMain.connect(gainMain).connect(this.ctx.destination);
    oscMain.start(now);
    oscMain.stop(now + 0.2);
  }

  playBonus() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1174.66, 1318.51].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.12, now + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.18);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }
};
