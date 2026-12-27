import { THEME_KEY } from './storage.js';

export function applyTheme(themeName) {
  const validThemes = ['morning', 'sunset', 'moonlight'];
  const chosen = validThemes.includes(themeName) ? themeName : 'morning';
  document.body.setAttribute('data-theme', chosen);
  try { localStorage.setItem(THEME_KEY, chosen); } catch {}
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-set-theme') === chosen);
  });
}

applyTheme(localStorage.getItem(THEME_KEY) || 'morning');
