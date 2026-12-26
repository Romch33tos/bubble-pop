window.GameStorage = {
  THEME_KEY: 'cozy_bubbles_theme',
  RECORDS_KEY: 'cozy_bubbles_records',

  loadTheme() {
    return localStorage.getItem(this.THEME_KEY) || 'morning';
  },

  saveTheme(theme) {
    localStorage.setItem(this.THEME_KEY, theme);
  },

  loadRecords() {
    try {
      const raw = localStorage.getItem(this.RECORDS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveRecord(score) {
    const records = this.loadRecords();
    records.push({ score, date: Date.now() });
    records.sort((a, b) => b.score - a.score);
    const top = records.slice(0, 5);
    localStorage.setItem(this.RECORDS_KEY, JSON.stringify(top));
    return top;
  },

  getBestScore() {
    const records = this.loadRecords();
    return records.length ? records[0].score : 0;
  },
};
