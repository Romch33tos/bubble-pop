const STORAGE_KEY = 'cozy_bubbles_top5';
const THEME_KEY = 'cozy_bubbles_theme';

function getRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveRecord(score) {
  if (score <= 0) return { isNewBest: false, best: getRecords()[0] || 0 };
  const records = getRecords();
  const prevBest = records.length > 0 ? records[0] : 0;
  records.push(score);
  records.sort((a, b) => b - a);
  const top5 = records.slice(0, 5);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(top5));
  } catch {}
  return {
    isNewBest: score > prevBest,
    best: top5[0] || score
  };
}

window.getRecords = getRecords;
window.saveRecord = saveRecord;
window.STORAGE_KEY = STORAGE_KEY;
window.THEME_KEY = THEME_KEY;
