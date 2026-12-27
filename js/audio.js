class CozyAudio {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('cozy_bubbles_muted') === '1';
    this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    this.stepIndex = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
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

    oscMain.connect(gainMain);
    gainMain.connect(this.ctx.destination);

    oscMain.start(now);
    oscMain.stop(now + 0.19);

    const oscSparkle = this.ctx.createOscillator();
    const gainSparkle = this.ctx.createGain();

    oscSparkle.type = 'triangle';
    oscSparkle.frequency.setValueAtTime(noteFreq * 2, now + 0.01);

    gainSparkle.gain.setValueAtTime(0.001, now + 0.01);
    gainSparkle.gain.linearRampToValueAtTime(0.075, now + 0.025);
    gainSparkle.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    oscSparkle.connect(gainSparkle);
    gainSparkle.connect(this.ctx.destination);

    oscSparkle.start(now + 0.01);
    oscSparkle.stop(now + 0.16);
  }

  playMatryoshka() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + i * 0.035;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.9, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, start + 0.08);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  playBonus(type) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melodies = {
      freeze:  [1046.50, 987.77, 783.99, 659.25],
      double:  [523.25, 659.25, 783.99, 1046.50, 1318.51],
      heart:   [523.25, 659.25, 1046.50],
      rainbow: [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1318.51]
    };
    const notes = melodies[type] || melodies.heart;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + idx * 0.042;

      osc.type = type === 'freeze' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  playMiss() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playClick() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

window.CozyAudio = CozyAudio;
