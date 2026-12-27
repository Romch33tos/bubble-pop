export const modalRecords = document.getElementById('modal-records');
export const modalHowto = document.getElementById('modal-howto');
export const modalPause = document.getElementById('modal-pause');
export const screenGameover = document.getElementById('screen-gameover');

export function renderRecordsModal(records) {
  const listEl = document.getElementById('records-list');
  listEl.innerHTML = '';
  if (records.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Пока пусто — сыграй первую партию! ✨</div>`;
    return;
  }
  const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
  records.forEach((val, idx) => {
    const row = document.createElement('div');
    row.className = 'record-row';
    row.innerHTML = `
      <div class="record-rank">
        <span>${medals[idx] || `${idx + 1}.`}</span>
        <span>Место №${idx + 1}</span>
      </div>
      <div class="record-score">${val}</div>
    `;
    listEl.appendChild(row);
  });
}

export function setActiveLayer(layerEl, layers) {
  layers.forEach(el => el.classList.remove('active'));
  if (layerEl) layerEl.classList.add('active');
}
