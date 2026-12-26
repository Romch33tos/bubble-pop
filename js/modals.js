window.GameModals = {
  init() {
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.remove('active');
      });
    });
  },

  showRecords() {
    const records = window.GameStorage.loadRecords();
    const list = document.getElementById('records-list');
    if (!records.length) {
      list.innerHTML = '<div class="empty-state">Пока рекордов нет 🌱</div>';
    } else {
      list.innerHTML = records.map((r, i) => {
        const medal = ['🥇', '🥈', '🥉'][i] || '•';
        return `<div class="record-row"><div class="record-rank">${medal} #${i + 1}</div><div class="record-score">${r.score}</div></div>`;
      }).join('');
    }
    document.getElementById('modal-records').classList.add('active');
  },

  showPause() {
    document.getElementById('modal-pause').classList.add('active');
  },

  hidePause() {
    document.getElementById('modal-pause').classList.remove('active');
  },

  showGameover(score, best, isNew) {
    document.getElementById('final-score').textContent = score;
    document.getElementById('best-score').textContent = best;
    document.getElementById('new-record-badge').classList.toggle('visible', isNew);
    document.getElementById('screen-gameover').classList.add('active');
  },
};
