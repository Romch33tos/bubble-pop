(() => {
  'use strict';

  window.GameCanvas.init();
  window.GameHud.init();
  window.GameModals.init();
  window.GameScreens.initTheme();
  window.GameState.audio = new window.CozyAudio();

  const btnSound = document.getElementById('btn-sound');
  const btnPause = document.getElementById('btn-pause');
  const btnPlay = document.getElementById('btn-play');
  const btnRecords = document.getElementById('btn-records');
  const btnHowto = document.getElementById('btn-howto');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnMenuPause = document.getElementById('btn-menu-pause');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnMenuOver = document.getElementById('btn-menu-over');

  btnSound.textContent = window.GameState.audio.muted ? '🔒' : '🔊';

  btnSound.addEventListener('click', () => {
    const m = window.GameState.audio.toggleMute();
    btnSound.textContent = m ? '🔒' : '🔊';
  });

  btnPlay.addEventListener('click', () => {
    window.GameState.audio.unlock();
    window.GameGame.start();
  });

  btnRecords.addEventListener('click', () => window.GameModals.showRecords());
  btnHowto.addEventListener('click', () => document.getElementById('modal-howto').classList.add('active'));

  btnPause.addEventListener('click', () => window.GameGame.pause());
  btnResume.addEventListener('click', () => window.GameGame.resume());
  btnRestartPause.addEventListener('click', () => window.GameGame.start());
  btnMenuPause.addEventListener('click', () => {
    window.GameState.running = false;
    window.GameState.paused = false;
    window.GameHud.show(false);
    window.GameModals.hidePause();
    window.GameScreens.show('screen-menu');
  });

  btnPlayAgain.addEventListener('click', () => {
    document.getElementById('screen-gameover').classList.remove('active');
    window.GameGame.start();
  });

  btnMenuOver.addEventListener('click', () => {
    document.getElementById('screen-gameover').classList.remove('active');
    window.GameScreens.show('screen-menu');
  });

  const canvas = document.getElementById('game-canvas');
  const handlePointer = e => {
    if (!window.GameState.running || window.GameState.paused) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    window.GameBubbles.popAt(x, y);
  };

  canvas.addEventListener('pointerdown', e => {
    window.GameState.audio.unlock();
    handlePointer(e);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.GameState.running && !window.GameState.paused) {
      window.GameGame.pause();
    }
  });
})();
