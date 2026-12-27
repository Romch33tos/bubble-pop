const ui = {
  screenMenu: document.getElementById('screen-menu'),
  modalRecords: document.getElementById('modal-records'),
  modalHowto: document.getElementById('modal-howto'),
  modalPause: document.getElementById('modal-pause'),
  screenGameover: document.getElementById('screen-gameover')
};

function closeModal(targetId) {
  const el = document.getElementById(targetId);
  if (el) el.classList.remove('active');
}

function openRecords() {
  audio.playClick();
  renderRecordsModal();
  ui.modalRecords.classList.add('active');
}

function openHowto() {
  audio.playClick();
  ui.modalHowto.classList.add('active');
}

window.closeModal = closeModal;
window.openRecords = openRecords;
window.openHowto = openHowto;
window.ui = ui;
