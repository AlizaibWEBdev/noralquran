import { toast } from './toast';

// Bookmark toggles. Same storage key/format as the previous app
// ({"36:5": true}) so existing users keep their saved verses.
export const STORAGE_KEY = 'nur_quran_bookmarks';

export function readBookmarks(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function write(map: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

function paint(btn: HTMLElement, on: boolean) {
  btn.setAttribute('aria-pressed', String(on));
  btn.querySelector('span')!.textContent = on ? 'Saved' : 'Save';
}

// Saved ayahs are highlighted, and show a filled bookmark in place of the "more" dots.
const markAyah = (key: string, on: boolean) =>
  document.querySelectorAll(`[data-ayah="${key}"], [data-of="${key}"]`).forEach((ayah) => {
    ayah.classList.toggle('is-saved', on);
    ayah.querySelector('.more use')?.setAttribute('href', on ? '#i-bookmark' : '#i-more');
  });

const paintAll = () => {
  const saved = readBookmarks();
  document.querySelectorAll<HTMLElement>('[data-bookmark]').forEach((btn) => paint(btn, !!saved[btn.dataset.bookmark!]));
};
paintAll();
Object.keys(readBookmarks()).filter((k) => /^\d+:\d+$/.test(k)).forEach((k) => markAyah(k, true));
document.addEventListener('ayahsheet', paintAll);

document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-bookmark]');
  if (!btn) return;
  const key = btn.dataset.bookmark!;
  const map = readBookmarks();
  if (map[key]) delete map[key];
  else map[key] = true;
  write(map);
  paint(btn, !!map[key]);
  markAyah(key, !!map[key]);
  toast(map[key] ? 'Saved to bookmarks' : 'Removed from bookmarks');
});
