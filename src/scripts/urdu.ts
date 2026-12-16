// Swaps the Urdu translation between Kanzul Iman, which is in the page, and another one (fetched on demand).
import { URDU } from '../lib/options';

const root = document.documentElement;
const verses = [...document.querySelectorAll<HTMLElement>('[data-ayah] .translation.urdu')].map((el) => {
  const [s, a] = el.closest<HTMLElement>('[data-ayah]')!.dataset.ayah!.split(':').map(Number);
  return { el, s, a, own: el.textContent! };
});

const loaded = new Map<string, Promise<string[]>>();
const load = (url: string) => {
  if (!loaded.has(url)) {
    const job = fetch(url).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    job.catch(() => loaded.delete(url));
    loaded.set(url, job);
  }
  return loaded.get(url)!;
};

let latest = '';
// `paint` wraps the change so the caller can keep the reader's place. Returns false if the text could not load.
export async function applyUrdu(id: string, paint: (change: () => void) => void): Promise<boolean> {
  latest = id;
  const choice = URDU.find((u) => u.id === id) ?? URDU[0];
  const texts = new Map<number, string[]>();
  let ok = true;
  try {
    if (choice.id) await Promise.all([...new Set(verses.map((v) => v.s))].map(async (s) => texts.set(s, await load(`/urdu/${choice.id}/${s}.json`))));
  } catch {
    ok = false;
  }
  if (latest !== id) return true; // changed again meanwhile
  const shown = ok ? choice : URDU[0];
  paint(() => {
    for (const { el, s, a, own } of verses) el.textContent = shown.id ? texts.get(s)![a - 1] : own;
    root.classList.remove('urdu-loading');
  });
  document.querySelectorAll('[data-urdu-by]').forEach((el) => (el.textContent = shown.by));
  document.querySelectorAll('[data-urdu-name]').forEach((el) => (el.textContent = shown.name));
  return ok;
}
