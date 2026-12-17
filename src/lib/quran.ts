// Build-time data layer. Reads the JSON that scripts/sync-data.mjs downloads
// into ./data and shapes it for the page templates. Never shipped to the browser.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { SURAH_NAMES, PARA_NAMES } from './names';
import INDOPAK from '../data/indopak.json';
import LINES_15 from '../data/indopak-lines.json';
import LINES_13 from '../data/indopak-lines-13.json';
import PARA_STARTS from '../data/para-starts.json';

const DATA = path.resolve(process.cwd(), 'data');
const readJson = (file: string) => JSON.parse(readFileSync(path.join(DATA, file), 'utf8'));

export const SITE = 'https://nural-quran.com';
export const SITE_NAME = 'Nur al-Quran';

export type Lang = 'english' | 'urdu' | 'bangla' | 'hindi';

export const TRANSLATIONS: Record<Lang, { label: string; native: string; translator: string; code: string; dir: 'ltr' | 'rtl' }> = {
  english: { label: 'English', native: 'English', translator: 'Saheeh International', code: 'en', dir: 'ltr' },
  urdu: { label: 'Urdu', native: 'اردو', translator: 'Imam Ahmed Raza Khan (Kanzul Iman)', code: 'ur', dir: 'rtl' },
  bangla: { label: 'Bangla', native: 'বাংলা', translator: 'Muhiuddin Khan', code: 'bn', dir: 'ltr' },
  hindi: { label: 'Hindi', native: 'हिंदी', translator: 'Muhammad Farooq Khan and Muhammad Ahmed', code: 'hi', dir: 'ltr' },
};

export interface Ayah {
  surah: number;
  number: number; // in surah
  global: number;
  arabic: string; // Madinah (Uthmani) script
  indopak: { text: string; end: string }; // IndoPak script; `end` is the numbered circle with its pause sign
  // Where its lines begin in the 15-line and 13-line prints, see scripts/make-lines.mjs
  lines15: string;
  lines13: string;
  transliteration: string;
  english: string;
  urdu: string; // Kanzul Iman
  jalandhry: string;
  bangla: string;
  hindi: string;
  juz: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  manzil: number;
  rukuEnd: string; // "2.13" where the 2nd ruku of the surah, 13 ayat long, ends; else empty
  sajda: false | { recommended: boolean; obligatory: boolean };
}

export interface Surah {
  number: number;
  slug: string;
  name: string; // common transliterated name, e.g. "Ya-Sin"
  aliases: string[];
  arabicName: string;
  meaning: string | null; // null when the usual translation just repeats the name
  revelation: 'Makki' | 'Madani';
  ayahCount: number;
  rukuCount: number;
  juz: number[];
  pages: [number, number];
  sajdaAyahs: number[];
  ayahs: Ayah[];
  audio: { id: string; reciter: string; url: string }[];
}

// "Yaseen" -> "Yaseen", "Quraish" -> "Quraysh": a translation that only repeats the name.
const sameName = (a: string, b: string) => {
  const n = (x: string) => x.toLowerCase().replace(/[^a-z]/g, '').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');
  return n(a) === n(b);
};

// The source prefixes ayah 1 of most surahs with the Bismillah, which the page shows as a heading.
// Compare bare letters: the order of the vowel marks varies between sources.
const bare = (t: string) => t.replace(/[^\u0621-\u064A\u0671]/g, '').replace(/\u0671/g, '\u0627');
const BISMILLAH_LETTERS = '\u0628\u0633\u0645\u0627\u0644\u0644\u0647\u0627\u0644\u0631\u062D\u0645\u0646\u0627\u0644\u0631\u062D\u064A\u0645';
function stripBismillah(text: string) {
  const words = text.split(/\s+/);
  return bare(words.slice(0, 4).join('')) === BISMILLAH_LETTERS ? words.slice(4).join(' ') : text;
}

const splitIndopak = (t: string) => {
  const at = t.search(/\s*\uF693?\u06DF[^\u0621-\u064A\s]*$/);
  return { text: t.slice(0, at), end: t.slice(at).trim() };
};
// As printed above each surah, in the same script as the verses.
export const BISMILLAH = splitIndopak(INDOPAK[0][0]).text;

// Paras begin where IndoPak prints begin them, which for seven of them is a few ayahs away from the
// Madinah division (Para 20 opens with its name, "A'man Khalaq", 27:60).
const paraOf = (s: number, a: number) => PARA_STARTS.findLastIndex(([ps, pa]) => s > ps || (s === ps && a >= pa)) + 1;

// Rukus follow the signs in the IndoPak text (558 in all). In these three the sign gave way to another.
const UNMARKED_RUKU = new Set(['3:171', '16:50', '25:60']);

let cache: Surah[] | null = null;

export function getSurahs(): Surah[] {
  if (cache) return cache;
  const ed = Object.fromEntries(
    ['arabic', 'english', 'urdu-kanzuliman', 'urdu-jalandhry', 'bangla', 'hindi', 'transliteration'].map((k) => [k, readJson(`editions/${k}.json`).surahs]),
  );

  const surahs: Surah[] = ed.arabic.map((s: any, i: number): Surah => {
    const number = s.number as number;
    const ayahs: Ayah[] = s.ayahs.map((a: any, j: number) => {
      let arabic: string = a.text.replace(/^﻿/, '');
      if (number !== 1 && number !== 9 && j === 0) arabic = stripBismillah(arabic);
      return {
        surah: number,
        number: a.numberInSurah,
        global: a.number,
        arabic,
        indopak: splitIndopak(INDOPAK[i][j]),
        lines15: LINES_15[i][j],
        lines13: LINES_13[i][j],
        transliteration: ed.transliteration[i].ayahs[j].text,
        english: ed.english[i].ayahs[j].text,
        urdu: ed['urdu-kanzuliman'][i].ayahs[j].text,
        jalandhry: ed['urdu-jalandhry'][i].ayahs[j].text,
        bangla: ed.bangla[i].ayahs[j].text,
        hindi: ed.hindi[i].ayahs[j].text,
        juz: paraOf(number, a.numberInSurah),
        page: a.page,
        ruku: a.ruku,
        hizbQuarter: a.hizbQuarter,
        manzil: a.manzil,
        rukuEnd: '',
        sajda: a.sajda ? { recommended: a.sajda.recommended, obligatory: a.sajda.obligatory } : false,
      };
    });
    let rukus = 0;
    let since = 0;
    for (const a of ayahs) {
      since++;
      if (!a.indopak.end.includes('\u06E0') && !UNMARKED_RUKU.has(`${number}:${a.number}`) && a.number < ayahs.length) continue;
      a.rukuEnd = `${++rukus}.${since}`;
      since = 0;
    }
    const audio = Object.entries(readJson(`audio/${number}.json`)).map(([id, v]: [string, any]) => ({
      id,
      reciter: v.reciter,
      url: v.url,
    }));
    const names = SURAH_NAMES[i];
    return {
      number,
      slug: names.slug,
      name: names.name,
      aliases: names.aliases,
      arabicName: s.name.replace(/^سُورَةُ\s*/, '').replace(/ٱ/g, 'ا'),
      meaning: sameName(s.englishNameTranslation, s.englishName) ? null : s.englishNameTranslation,
      revelation: s.revelationType === 'Meccan' ? 'Makki' : 'Madani',
      ayahCount: ayahs.length,
      rukuCount: rukus,
      juz: [...new Set(ayahs.map((a) => a.juz))],
      pages: [ayahs[0].page, ayahs[ayahs.length - 1].page],
      sajdaAyahs: ayahs.filter((a) => a.sajda).map((a) => a.number),
      ayahs,
      audio,
    };
  });
  if (surahs.reduce((n, s) => n + s.rukuCount, 0) !== 558) throw new Error('expected 558 rukus');
  cache = surahs;
  return surahs;
}

export const getSurah = (n: number) => getSurahs()[n - 1];
export const getAyah = (s: number, a: number) => getSurah(s).ayahs[a - 1];

// ---- Paras (juz) ---------------------------------------------------------

export interface Para {
  number: number;
  name: string;
  arabic: string;
  ayahs: Ayah[];
  surahs: number[];
  pages: [number, number];
}

export function getParas(): Para[] {
  const all = getSurahs().flatMap((s) => s.ayahs);
  return PARA_NAMES.map((p, i) => {
    const ayahs = all.filter((a) => a.juz === i + 1);
    return {
      number: i + 1,
      ...p,
      ayahs,
      surahs: [...new Set(ayahs.map((a) => a.surah))],
      pages: [ayahs[0].page, ayahs[ayahs.length - 1].page] as [number, number],
    };
  });
}

// ---- Manzils: the Quran in seven parts, for reading it in a week ----------

export const getManzils = () =>
  Array.from({ length: 7 }, (_, i) => {
    const ayahs = getSurahs().flatMap((s) => s.ayahs).filter((a) => a.manzil === i + 1);
    return { number: i + 1, ayahs, surahs: [...new Set(ayahs.map((a) => a.surah))] };
  });
export type Manzil = ReturnType<typeof getManzils>[number];

// ---- Tafsir --------------------------------------------------------------

export interface VerseRef {
  surah: number;
  ayah: number;
}

export interface TafsirEntry {
  author: string;
  html: string;
  words: number;
  // Verse range this commentary covers (may cross into the next surah); null when it is for this ayah alone.
  group: { from: VerseRef; to: VerseRef } | null;
  // True when this ayah is where the commentary "lives" (ungrouped, or first of its group).
  owned: boolean;
}

const GROUP = /(\d+):(\d+) to (\d+):(\d+)/;
const cmp = (a: VerseRef, b: VerseRef) => a.surah - b.surah || a.ayah - b.ayah;

// Tafsir is third-party markdown; render it without allowing raw HTML through,
// and push its headings below the page's own h1/h2/h3.
const md = new Marked({
  renderer: {
    html: ({ text }) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    heading({ tokens, depth }) {
      const level = Math.min(depth + 3, 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

export function getTafsir(surah: number, ayah: number): TafsirEntry[] {
  const raw = readJson(`tafsir/${surah}_${ayah}.json`) as { author: string; groupVerse: string | null; content: string }[];
  const here = { surah, ayah };
  return raw.flatMap((t) => {
    const m = t.groupVerse ? GROUP.exec(t.groupVerse) : null;
    const group = m
      ? { from: { surah: Number(m[1]), ayah: Number(m[2]) }, to: { surah: Number(m[3]), ayah: Number(m[4]) } }
      : null;
    // The source API sometimes returns a neighbouring group's commentary for a
    // verse it does not cover (e.g. 10:42 -> "10:32 to 10:41"). Drop those.
    if (group && (cmp(here, group.from) < 0 || cmp(here, group.to) > 0)) return [];
    return [{
      author: t.author,
      // "Ja`far", "`Ali": a letter (ayn) or an opening quote here, not markdown's sign for code.
      html: md.parse(t.content.replaceAll('`', '‘'), { async: false }) as string,
      words: t.content.split(/\s+/).length,
      group,
      owned: !group || cmp(group.from, here) === 0,
    }];
  });
}

// An ayah page is worth indexing only when it carries enough commentary that
// appears on no other ayah page. Otherwise it stays live but noindex.
export const MIN_OWNED_TAFSIR_WORDS = 250;

export function ownedTafsirWords(tafsir: TafsirEntry[]) {
  return tafsir.filter((t) => t.owned).reduce((n, t) => n + t.words, 0);
}

const indexable = new Map<string, boolean>();

// Verses people search for by number ("quran 60 8", "quran 94 6") are indexed whatever their commentary.
const SEARCHED = new Set('3:160 5:43 5:47 13:28 19:68 23:5 31:18 55:56 60:8 61:6 66:12 67:3 67:13 78:8 78:33 81:26 93:4 93:7 94:6'.split(' '));

// Used by both the ayah page (robots meta) and the sitemap, so they always agree.
export function isAyahIndexable(surah: number, ayah: number) {
  const key = `${surah}:${ayah}`;
  if (!indexable.has(key)) {
    indexable.set(key, SEARCHED.has(key) || ownedTafsirWords(getTafsir(surah, ayah)) >= MIN_OWNED_TAFSIR_WORDS);
  }
  return indexable.get(key)!;
}

// ---- Helpers -------------------------------------------------------------

export const surahUrl = (s: Surah, lang: Lang = 'english') =>
  lang === 'english' ? `/surah/${s.slug}` : `/surah/${s.slug}/${lang}`;
export const rukuUrl = (s: Surah, n: number) => `/surah/${s.slug}/ruku-${n}`;
export const translitUrl = (s: Surah) => `/surah/${s.slug}/transliteration`;

// The ayahs of each ruku of a surah, in order.
export function getRukus(s: Surah): Ayah[][] {
  const rukus: Ayah[][] = [[]];
  for (const a of s.ayahs) {
    rukus.at(-1)!.push(a);
    if (a.rukuEnd && a.number < s.ayahCount) rukus.push([]);
  }
  return rukus;
}

// "2:155-157 3:200" -> the surahs and ayahs meant
export const passagesOf = (refs: string) =>
  refs.split(' ').map((ref) => {
    const [surah, from, to = from] = ref.split(/[:-]/).map(Number);
    const s = getSurah(surah);
    if (!s || !(from >= 1 && to >= from && to <= s.ayahCount)) throw new Error(`no such verses: ${ref}`);
    return { s, ayahs: s.ayahs.slice(from - 1, to) };
  });

export const ayahUrl = (s: Surah, a: number) => `/surah/${s.slug}/ayat-${a}`;
export const manzilUrl = (n: number) => `/manzil/${n}`;
export const paraUrl = (n: number) => `/para/${n}`;
export const ayahAudio = (s: number, a: number) =>
  `https://the-quran-project.github.io/Quran-Audio/Data/1/${s}_${a}.mp3`;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
// The popular spelling (from the slug) is what people type into Google:
// "Surah Yaseen", "Surah Rahman", "Surah Juma".
export const popularName = (s: Surah) =>
  s.slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('-');
export const surahTitle = (s: Surah) => `Surah ${popularName(s)}`;
// "Surah Yaseen (Ya-Sin)" when the formal name differs, else "Surah Mulk".
const normalizeName = (n: string) =>
  n.toLowerCase().replace(/^(al|an|ar|as|at|ash|az|ad|adh)-/, '').replace(/['’\-]/g, '');
export const surahTitleFull = (s: Surah) =>
  normalizeName(s.name) === normalizeName(s.slug) ? surahTitle(s) : `${surahTitle(s)} (${s.name})`;

// Google shows ~60-65 title characters; use the longest suffix that still fits.
export const fitTitle = (main: string, suffixes: string[], max = 65) =>
  suffixes.map((x) => `${main} – ${x}`).find((t) => t.length <= max) ?? main;

export const truncate =(text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
};
