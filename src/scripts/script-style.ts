// Swaps the Arabic between the IndoPak text in the page and the Madinah text (fetched on demand).
const root = document.documentElement;
const FACES = ['madinah', 'amiri', 'naskh'];

interface Verse { text: HTMLElement; mark: HTMLElement | null; s: number; a: number; indopak: [string, string] }

let verses: Verse[] | null = null;
const collect = () =>
  (verses ??= [...document.querySelectorAll<HTMLElement>('.arabic > .ar-text')].map((text) => {
    // The Bismillah heading is ayah 1:1 without its number.
    const [s, a] = (text.closest<HTMLElement>('[data-ayah]')?.dataset.ayah ?? '1:1').split(':').map(Number);
    const mark = text.parentElement!.querySelector<HTMLElement>('.ayah-mark');
    return { text, mark, s, a, indopak: [text.textContent!.replaceAll('\u200D', ''), mark?.textContent ?? ''] };
  }));

const loaded = new Map<number, Promise<string[]>>();
const load = (s: number) => {
  if (!loaded.has(s)) {
    loaded.set(s, fetch(`/madinah/${s}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }));
  }
  return loaded.get(s)!;
};

const digits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

// `paint` wraps the DOM change so the caller can keep the reader's place. Returns false if the text could not load.
export async function applyScript(face: string, paint: (change: () => void) => void): Promise<boolean> {
  const list = collect();
  const madinah = FACES.includes(face);
  const texts = new Map<number, string[]>();
  try {
    if (madinah) await Promise.all([...new Set(list.map((v) => v.s))].map(async (s) => texts.set(s, await load(s))));
  } catch {
    loaded.clear();
    root.classList.remove('script-madinah', ...FACES.map((f) => `quran-${f}`));
    return false;
  }
  paint(() => {
    root.classList.remove(...FACES.map((f) => `quran-${f}`));
    root.classList.toggle('script-madinah', madinah);
    root.classList.toggle('script-ready', madinah);
    if (madinah) root.classList.add(`quran-${face}`);
    for (const v of list) {
      v.text.textContent = madinah ? texts.get(v.s)![v.a - 1] : v.indopak[0];
      if (v.mark) v.mark.textContent = madinah ? `\u06DD${digits(v.a)}` : v.indopak[1];
    }
  });
  return true;
}
