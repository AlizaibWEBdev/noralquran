// The reader's last position, shown as "Continue reading" on the homepage.
export interface LastRead {
  key: string; // "36:12"
  label: string;
  url: string;
}
const STORAGE_KEY = 'nur_last_read';

export function readLast(): LastRead | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return v && /^\d+:\d+$/.test(v.key) && typeof v.label === 'string' && /^\/(surah|para|manzil)\//.test(v.url) ? v : null;
  } catch {
    return null;
  }
}

export function saveLast(last: LastRead) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(last));
  } catch {}
}
