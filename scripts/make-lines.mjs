// Regenerates where each line of two printed IndoPak mushafs begins, so the Arabic view can show real
// Quran pages: src/data/indopak-lines.json (15 lines, 610 pages) and src/data/indopak-lines-13.json
// (13 lines, Taj Company, 847 pages). Only positions are taken from the sources; the words always come
// from src/data/indopak.json. Run after scripts/make-indopak.mjs.
//
// Format: [surah][ayah] = "page.line.word" for the ayah's first word, then one more for each new
// line inside it, e.g. "586.3.0 586.4.4" (word 4 of this ayah starts line 4 of page 586).
import { readFile, writeFile } from 'node:fs/promises';

const cacheDir = process.argv[2]; // optional folder of already downloaded 15-line pages
const json = async (file) => JSON.parse(await readFile(new URL(`../src/data/${file}`, import.meta.url), 'utf8'));
const text = await json('indopak.json');
const WORDS = await json('glyph-words.json');
const PARA_STARTS = await json('para-starts.json');

// Number of letters, which all editions agree on; spaces, marks and signs are written differently.
const letters = (t) => [...t].map((c) => WORDS[c] ?? c).join('').replace(/[^\u0621-\u063A\u0641-\u064A\u06A9\u06BE\u06C1\u06CC\u06D2]/g, '').length;

async function get(url) {
  for (let tries = 1; ; tries++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (tries === 4) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * tries));
    }
  }
}

// Each source becomes a list of [page, line, letters on that line] in reading order.
async function lines15() {
  const words = new Map();
  for (let n = 1; n <= 610; n++) {
    const page = cacheDir
      ? JSON.parse(await readFile(`${cacheDir}/${n}.json`, 'utf8'))
      : (await get(`https://api.qurancdn.com/api/qdc/verses/by_page/${n}?words=true&mushaf=6&word_fields=text_indopak_nastaleeq,line_number,page_number,verse_key&per_page=all&filter_page_words=true`))
          .verses.flatMap((v) => v.words.map((w) => [v.verse_key, w.position, w.page_number, w.line_number, w.text_indopak_nastaleeq]));
    for (const [key, at, p, l, t] of page) words.set(`${key}:${at}`, [...key.split(':').map(Number), at, p, l, t]);
  }
  return [...words.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(([, , , p, l, t]) => [p, l, letters(t)]);
}

async function lines13() {
  // Positions from Tarteel's Quranic Universal Library, "Indopak 13 lines (Taj company)", as republished here.
  const { pages } = await get('https://raw.githubusercontent.com/DU-LIBRARY/hafiz13/6c61930eb94d6ab063ff45a8ac674e39e41fac45/mushaf.json');
  // A line is a list of words, or {w: words} when centred; surah banners, Bismillahs and blanks are other values.
  return pages.flatMap((page, p) => page.flatMap((line, l) => {
    const words = line?.w ?? line;
    return Array.isArray(words) && typeof words[0] === 'string' ? [[p + 1, l + 1, letters(words.join(''))]] : [];
  }));
}

async function make(file, source, perPage) {
  // Letter offset at which each printed line starts.
  const starts = new Map();
  let total = 0;
  let last = '';
  for (const [p, l, n] of await source()) {
    if (n && `${p}.${l}` !== last) starts.set(total, (last = `${p}.${l}`));
    total += n;
  }

  let at = 0;
  let here = '';
  let used = 0;
  const out = text.map((ayahs) => ayahs.map((ayah) => {
    const breaks = [];
    ayah.split(' ').forEach((w, k) => {
      const n = letters(w);
      if (!n) return;
      const line = starts.get(at);
      if (line) {
        here = line;
        used++;
      }
      if (line || !breaks.length) breaks.push(`${here}.${breaks.length ? k : 0}`);
      at += n;
    });
    return breaks.join(' ');
  }));
  if (at !== total) throw new Error(`${file}: ${total} letters in the layout, ${at} in our text`);
  if (used !== starts.size) throw new Error(`${file}: ${starts.size - used} lines start inside a word`);

  let order = 0;
  for (const line of starts.values()) {
    const [p, l] = line.split('.').map(Number);
    if (p * 100 + l <= order || l > perPage) throw new Error(`${file}: line ${line} is out of order`);
    order = p * 100 + l;
  }
  // Every printed page must be full: its lines of text, plus a title and a Bismillah for each surah
  // starting there. The first two pages (Al-Fatiha and the opening of Al-Baqarah) are ornamental.
  const rows = new Map();
  out.forEach((ayahs, i) => {
    const seen = new Set(ayahs.flatMap((a) => a.split(' ').map((b) => b.replace(/\.\d+$/, ''))));
    for (const line of seen) rows.set(parseInt(line), (rows.get(parseInt(line)) ?? 0) + 1);
    const p = parseInt(ayahs[0]);
    rows.set(p, rows.get(p) + (i === 0 || i === 8 ? 1 : 2));
  });
  const uneven = [...rows].filter(([p, n]) => p > 2 && p < rows.size && n !== perPage).map(([p, n]) => `${p} (${n})`);
  // In IndoPak print every para opens a page.
  const offTop = PARA_STARTS.filter(([i, a]) => {
    const [p, l] = out[i - 1][a - 1].split('.').map(Number);
    return p > 2 && l !== 1 && a !== 1;
  });
  if (uneven.length || offTop.length) throw new Error(`${file}: pages without ${perPage} lines: ${uneven}; paras not at the top of a page: ${offTop}`);
  await writeFile(new URL(`../src/data/${file}`, import.meta.url), `[\n${out.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
  console.log(`${file}: ${starts.size} lines on ${rows.size} pages, all full, every para at the top of a page`);
}

await make('indopak-lines.json', lines15, 15);
await make('indopak-lines-13.json', lines13, 13);
