// Regenerates src/data/indopak.json, the IndoPak-script Quran text (surah -> ayah -> text).
// The result is committed rather than downloaded at build time so the text readers see is
// exactly the one that was checked. Source: quran.com "text_indopak_nastaleeq", made for
// src/fonts/indopak.woff2. Needs data/ (npm run sync-data) for the cross-check.
import { readFile, writeFile } from 'node:fs/promises';

const res = await fetch('https://api.quran.com/api/v4/quran/verses/indopak_nastaleeq');
if (!res.ok) throw new Error(`quran.com: HTTP ${res.status}`);
const { verses } = await res.json();
const madinah = JSON.parse(await readFile(new URL('../data/editions/arabic.json', import.meta.url), 'utf8')).surahs;

// The font draws some words with one private-use glyph because their marks do not stack properly as
// separate letters (the small noon of "اِۨ" belongs below the alef, for instance). Keep those glyphs in
// the text; this table is only for comparing and searching. Other private-use characters are ayah
// numbers and recitation signs.
const WORDS = JSON.parse(await readFile(new URL('../src/data/glyph-words.json', import.meta.url), 'utf8'));
const spell = (t) => t.replace(/[\uF61F\uF658\uF664-\uF669]/g, (c) => WORDS[c]);

// Slips in the source. Each is corrected only where at least two other IndoPak editions agree against
// it: QuranWBW v5.4, quran.com text_indopak and fawazahmed0 ara-quranindopak.
// Written with escapes where a shadda is involved, because the order of marks matters for matching.
const FIXES = {
  // letters and vowels
  '2:126': ['الْاَخِرِ', 'الْاٰخِرِ'],
  '2:148': ['فَاسْتَبِقُوْا', 'فَاسْتَبِقُوا'],
  '6:11': [' اَنْظُرُوْا', ' انْظُرُوْا'],
  '10:27': ['عَاصمٍ', 'عَاصِمٍ'],
  '30:15': ['ص\u0651\u064Eلِحٰتِ', 'ص\u0651\u0670لِحٰتِ'],
  '30:45': ['ص\u0651\u064Eلِحٰتِ', 'ص\u0651\u0670لِحٰتِ'],
  '97:4': [' مِنْ ', ' م\u0651\u0650نْ '],
  // waqf signs
  '4:150': ['\u06D9\u06DF', '\u06DF\u06D9'],
  '9:18': [' فَعَسٰ', ' \u06EB فَعَسٰ'],
  '11:94': [' وَاَخَذَتِ', ' \u06DA وَاَخَذَتِ'],
  '17:5': [' وَكَانَ', ' \u0615 وَكَانَ'],
  '41:24': ['\u06DA وَاِنْ', '\u0615 وَاِنْ'],
  '43:45': [' اَجَعَلْنَا', ' \u06D7 اَجَعَلْنَا'],
  '49:10': ['اَخَوَیْكُمْ', 'اَخَوَیْكُمْ \u06DA'],
  '58:4': ['\u06DA', '\u0615'],
  '79:27': ['\u06DF\u06D9', '\u06DF\u06EB'],
};

// Consonant skeleton, ignoring vowels, long-vowel letters and spelling differences between the scripts.
const skeleton = (t) =>
  t.replace(/\u06A9/g, 'ك').replace(/[\u06C1\u06BE]/g, 'ه').replace(/\u06C3/g, 'ة').replace(/[^\u0628-\u063A\u0641-\u0647]/g, '').replace(/لل/g, 'ل');
const BISMILLAH = skeleton('بسم الله الرحمن الرحيم');
// The one real spelling difference between the two prints.
const KNOWN = new Set(['72:16']);

const out = Array.from({ length: 114 }, () => []);
for (const { verse_key: key, text_indopak_nastaleeq: source } of verses) {
  const [s, a] = key.split(':').map(Number);
  let text = source;
  if (FIXES[key]) {
    const [from, to] = FIXES[key];
    if (text.split(from).length !== 2) throw new Error(`${key}: expected exactly one "${from}"`);
    text = text.replace(from, to);
  }
  // Al-Fatiha counts the Bismillah as ayah 1 everywhere on this site; the source leaves it unnumbered.
  if (s === 1) text = text.replace(/[\uF500-\uF61E]$/, String.fromCharCode(0xf500 + a - 1));
  const ours = skeleton(spell(text));
  const theirs = skeleton(madinah[s - 1].ayahs[a - 1].text);
  if (ours !== theirs && !(a === 1 && theirs === BISMILLAH + ours) && !KNOWN.has(key)) throw new Error(`${key}: letters differ from the Madinah text`);
  out[s - 1][a - 1] = text;
}
if (out.some((ayahs, i) => ayahs.length !== madinah[i].ayahs.length)) throw new Error('ayah counts differ');
await writeFile(new URL('../src/data/indopak.json', import.meta.url), `[\n${out.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
console.log(`Wrote ${out.flat().length} ayahs, all checked against the Madinah text`);
