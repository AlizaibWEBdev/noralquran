// Tajweed colours on the IndoPak text, as coloured spans inside the words. (The CSS Custom Highlight API
// would leave the text untouched, but Chromium drops letters when it paints highlights on wrapped Arabic.)
import { partsOf } from './pages';
import { toast } from './toast';

const root = document.documentElement;
const ayahs = [...document.querySelectorAll<HTMLElement>('[data-ayah]')];

const loaded = new Map<string, Promise<string[]>>();
const load = (s: string) => {
  if (!loaded.has(s)) {
    loaded.set(s, fetch(`/tajweed/${s}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }));
  }
  return loaded.get(s)!;
};

const JOINER = '\u200D';
const plain = (el: HTMLElement) => el.textContent!.replaceAll(JOINER, '');
const joins = (before: string, after: string) =>
  /[ئبت-خس-غف-هيی][ؐ-ًؚ-ٰٟۡ-ۭۤ]*$/.test(before) && /^[آ-غف-يی]/.test(after);

type Mark = [rule: string, from: number, to: number];

// Rebuilds `el` with the marks (positions in its plain text) as coloured spans.
function colour(el: HTMLElement, marks: Mark[], joiner: boolean) {
  const text = plain(el);
  const nodes: (string | HTMLElement)[] = [];
  let at = 0;
  const put = (to: number, rule = '') => {
    if (to <= at) return;
    let piece = text.slice(at, to);
    if (joiner) piece = (joins(text.slice(0, at), piece) ? JOINER : '') + piece + (joins(piece, text.slice(to)) ? JOINER : '');
    if (rule) {
      const span = document.createElement('span');
      span.className = `tajweed-${rule}`;
      span.textContent = piece;
      nodes.push(span);
    } else nodes.push(piece);
    at = to;
  };
  for (const [rule, from, to] of marks) {
    put(from);
    put(to, rule);
  }
  put(text.length);
  el.replaceChildren(...nodes);
}

// Colour must never change how the Quran is drawn. Some browsers need joiners to connect letters across
// spans; if neither way gives exactly the width of the plain words, leave the text uncoloured.
let mode: boolean | null | undefined;
async function safeMode() {
  if (mode !== undefined) return mode;
  await document.fonts.load('40px IndoPak', 'ا');
  const box = document.createElement('p');
  box.className = 'mushaf-line is-measured';
  box.style.cssText = 'position:absolute;visibility:hidden;font-size:40px';
  document.body.append(box);
  const samples: [string, Mark[]][] = [
    ['اِنَّ', [['g', 2, 5]]],
    ['مِنْ قَبْلِكَ', [['k', 2, 6], ['q', 7, 9]]],
    ['وَلَا الضَّآلِّیْنَ', [['m', 10, 13]]],
    ['هُدًی لِّلْمُتَّقِیْنَ', [['i', 2, 9], ['q', 17, 19]]],
    ['یُنْفِقُوْنَ', [['k', 2, 6]]],
  ];
  const width = () => box.getBoundingClientRect().width;
  const same = (joiner: boolean) =>
    samples.every(([text, marks]) => {
      box.textContent = text;
      const before = width();
      colour(box, marks, joiner);
      return Math.abs(width() - before) < 0.1;
    });
  mode = same(false) ? false : same(true) ? true : null;
  box.remove();
  return mode;
}

async function paint() {
  const on = () => root.classList.contains('tajweed') && !root.classList.contains('script-madinah');
  for (const el of document.querySelectorAll<HTMLElement>('.has-tajweed')) {
    el.classList.remove('has-tajweed');
    el.textContent = plain(el);
  }
  if (!on() || !ayahs.length) return;

  const surahs = [...new Set(ayahs.map((a) => a.dataset.ayah!.split(':')[0]))];
  let data: Map<string, string[]>;
  try {
    data = new Map(await Promise.all(surahs.map(async (s) => [s, await load(s)] as const)));
  } catch {
    loaded.clear();
    toast('Tajweed colours could not load. Check your connection.');
    return;
  }
  const joiner = await safeMode();
  if (joiner === null) return toast('This browser cannot show tajweed colours correctly.');
  if (!on()) return; // switched off while loading

  for (const ayah of ayahs) {
    const [s, a] = ayah.dataset.ayah!.split(':');
    const line = data.get(s)![Number(a) - 1];
    if (!line) continue;
    const marks = line.split(' ').map((m): Mark => {
      const [from, count] = m.slice(1).split('.').map(Number);
      return [m[0], from, from + count];
    });
    // The ayah's text, or its pieces on the printed lines (data-at: where each begins).
    for (const part of partsOf(ayah)) {
      const el = part.querySelector<HTMLElement>('.ar-text')!;
      const start = Number(part.dataset.at ?? 0);
      const length = plain(el).length;
      const here = marks.filter(([, from, to]) => to > start && from < start + length).map(([r, from, to]): Mark => [r, Math.max(from - start, 0), Math.min(to - start, length)]);
      if (!here.length) continue;
      colour(el, here, joiner);
      el.classList.add('has-tajweed');
    }
  }
}

document.addEventListener('arabicchange', paint);
