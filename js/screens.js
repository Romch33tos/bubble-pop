window.GameScreens = {
  show(id) {
    document.querySelectorAll('.screen-layer').forEach(el => {
      el.classList.toggle('active', el.id === id);
    });
  },

  hideAll() {
    document.querySelectorAll('.screen-layer').forEach(el => {
      el.classList.remove('active');
    });
  },

  initTheme() {
    const theme = window.GameStorage.loadTheme();
    document.body.dataset.theme = theme;
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setTheme === theme);
      btn.addEventListener('click', () => {
        const t = btn.dataset.setTheme;
        document.body.dataset.theme = t;
        window.GameStorage.saveTheme(t);
        document.querySelectorAll('[data-set-theme]').forEach(b => {
          b.classList.toggle('active', b.dataset.setTheme === t);
        });
      });
    });
  },
};
