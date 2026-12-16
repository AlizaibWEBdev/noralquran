// Regenerates src/data/tajweed.json: which letters of the IndoPak text carry which tajweed rule.
// The rules come from cpfair/quran-tajweed (CC BY 4.0), marked on the Tanzil Uthmani text. They are
// carried over letter by letter, then every result is checked against the marks printed in the
// IndoPak text. Run after scripts/make-indopak.mjs.
//
// Format: [surah][ayah] = "q12.2 m40.3": rule, first character and length within the ayah text.
import { readFile, writeFile } from 'node:fs/promises';

const json = async (file) => JSON.parse(await readFile(new URL(`../src/data/${file}`, import.meta.url), 'utf8'));
const text = await json('indopak.json');
const WORDS = await json('glyph-words.json');
const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
};
const rules = JSON.parse(await get('https://raw.githubusercontent.com/cpfair/quran-tajweed/master/output/tajweed.hafs.uthmani-pause-sajdah.json'));
// The exact copy of the Tanzil text that the offsets above refer to.
const uthmani = new Map((await get('https://github.com/cpfair/quran-tajweed/files/7281388/quran-uthmani.txt')).split('\n').map((l) => l.trim().split('|')).filter((p) => p.length === 3).map(([s, a, t]) => [`${s}:${a}`, t]));

// Rules not listed (natural madd, silent letters, hamzat wasl) are left uncoloured to keep the page calm.
const CODE = {
  ghunnah: 'g',
  idghaam_ghunnah: 'i', idghaam_no_ghunnah: 'i', idghaam_shafawi: 'i', idghaam_mutajanisayn: 'i', idghaam_mutaqaribayn: 'i',
  ikhfa: 'k', ikhfa_shafawi: 'k',
  iqlab: 'b',
  qalqalah: 'q',
  madd_muttasil: 'm', madd_munfasil: 'm', madd_6: 'm',
};

const LETTER = /[ء-غف-يٱکھہیے]/;
const SMALL = /[ٰۥۦ]/; // small alef, waw and yeh: letters in the Uthmani text, marks in IndoPak
const shape = (c) => (/[اأإآٱ]/.test(c) ? 'ا' : /[ىئيی]/.test(c) ? 'ي' : c === 'ؤ' ? 'و' : c === 'ک' ? 'ك' : /[ہھ]/.test(c) ? 'ه' : c);
const soft = (c) => /[اويء]/.test(c);

// Letters with the span of characters (letter and its marks) each one occupies.
function clusters(t) {
  const out = [];
  for (let i = 0; i < t.length; i++) {
    const spelled = WORDS[t[i]];
    if (!spelled && !LETTER.test(t[i])) continue;
    let to = i + 1;
    while (to < t.length && /[ؐ-ًؗ-ٰٟۡ-ۭۤ]/.test(t[to])) to++;
    if (spelled) clusters(spelled).forEach((c) => out.push({ c: c.c, from: i, to, marks: c.marks }));
    else out.push({ c: shape(t[i]), from: i, to, marks: t.slice(i + 1, to) });
  }
  return out;
}

// Best pairing of two spellings of the same ayah (edit distance; long-vowel letters may differ).
function align(a, b) {
  const W = b.length + 1;
  const cost = new Int32Array((a.length + 1) * W);
  const gap = (x) => (x.small ? 1 : soft(x.c) ? 3 : 9);
  for (let i = 1; i <= a.length; i++) cost[i * W] = cost[(i - 1) * W] + gap(a[i - 1]);
  for (let j = 1; j <= b.length; j++) cost[j] = cost[j - 1] + gap(b[j - 1]);
  const swap = (x, y) => (x.c === y.c ? (x.small ? 1 : 0) : soft(x.c) && soft(y.c) ? 4 : 20);
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      cost[i * W + j] = Math.min(cost[(i - 1) * W + j - 1] + swap(a[i - 1], b[j - 1]), cost[(i - 1) * W + j] + gap(a[i - 1]), cost[i * W + j - 1] + gap(b[j - 1]));
  const pair = Array(a.length).fill(-1);
  for (let i = a.length, j = b.length; i > 0; ) {
    if (j > 0 && cost[i * W + j] === cost[(i - 1) * W + j - 1] + swap(a[i - 1], b[j - 1])) pair[--i] = --j;
    else if (cost[i * W + j] === cost[(i - 1) * W + j] + gap(a[i - 1])) pair[--i] = j > 0 ? -j - 1 : -1; // sits on the letter before it
    else j--;
  }
  return pair.map((p) => (p >= 0 ? p : p < -1 ? -p - 2 : 0));
}

// What the printed text must show for a colour to be right.
const TANWEEN = /[ً-ٍۭٖۢٗ]/;
const bare = (x) => !/[َ-ِٰ]/.test(x.marks);
const CHECK = {
  g: (l) => l.some((x) => 'نم'.includes(x.c) && x.marks.includes('ّ')),
  q: (l) => 'قطبجد'.includes(l[0].c),
  k: (l) => l.length > 1 && (TANWEEN.test(l[0].marks) || ('نم'.includes(l[0].c) && bare(l[0])) || l[0].c === 'ا'),
  b: (l) => l.at(-1).c === 'ب',
  i: (l) => l.length > 1 ? l.at(-1).marks.includes('ّ') || 'يو'.includes(l.at(-1).c) : bare(l[0]),
  m: (l) => l.some((x) => /[ٓۤ]/.test(x.marks)),
};

const counts = {};
const failed = {};
const out = text.map((ayahs) => ayahs.map(() => ''));
for (const { surah, ayah, annotations } of rules) {
  // Tanzil prefixes the first ayah of each surah with the Bismillah, which is not part of our text.
  const source = uthmani.get(`${surah}:${ayah}`);
  const skip = ayah === 1 && surah !== 1 && surah !== 9 ? source.split(' ').slice(0, 4).join(' ').length + 1 : 0;
  const a = [...source].flatMap((c, i) => (i >= skip && (LETTER.test(c) || SMALL.test(c)) && c !== 'ـ' ? [{ c: SMALL.test(c) ? { 'ٰ': 'ا', 'ۥ': 'و', 'ۦ': 'ي' }[c] : shape(c), small: SMALL.test(c), at: i }] : []));
  const b = clusters(text[surah - 1][ayah - 1]);
  const pair = align(a, b);
  const found = [];
  for (const { rule, start, end } of annotations) {
    const code = CODE[rule];
    if (!code || start < skip) continue;
    // A range may begin on a mark; the colour then covers the letter carrying it.
    let first = a.findIndex((x) => x.at >= start);
    if (first < 0) first = a.length;
    if (a[first]?.at !== start) first--;
    const last = a.findLastIndex((x) => x.at < end);
    const idx = [];
    for (let i = first; i <= last; i++) idx.push(pair[i]);
    let lo = Math.min(...idx);
    const hi = Math.max(...idx);
    // IndoPak prints the madd of "عَلٰۤی" on the letter before the yeh, not on the yeh.
    if (code === 'm' && !CHECK.m(b.slice(lo, hi + 1)) && lo > 0) lo--;
    const letters = b.slice(lo, hi + 1);
    counts[code] = (counts[code] ?? 0) + 1;
    if (!CHECK[code](letters)) {
      (failed[rule] ??= []).push(`${surah}:${ayah} ${letters.map((x) => x.c + x.marks).join('')}`);
      continue;
    }
    found.push([letters[0].from, letters.at(-1).to, code]);
  }
  found.sort((x, y) => x[0] - y[0]);
  out[surah - 1][ayah - 1] = found.map(([from, to, code]) => `${code}${from}.${to - from}`).join(' ');
}
const lost = Object.values(failed).flat().length;
console.log('Coloured:', counts, 'left out:', lost);
for (const [rule, list] of Object.entries(failed)) console.log(`  ${rule}: ${list.length}, e.g. ${list.slice(0, 12).join(' | ')}`);
await writeFile(new URL('../src/data/tajweed.json', import.meta.url), `[\n${out.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
