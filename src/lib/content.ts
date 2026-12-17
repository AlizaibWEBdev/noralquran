// Data-driven copy for surah pages. Every sentence is built from facts that
// differ per surah (position, length, paras, pages, sajda, neighbours), so no
// two pages share boilerplate paragraphs.
import TIMINGS from '../data/timings.json';
import { ORDINAL, PARA_NAMES } from './names';
import { nativeCopy } from './native';
import { pdfOf } from './pdfs';
import { TRANSLATIONS, getSurah, paraUrl, plural, popularName, surahTitle, surahUrl, type Lang, type Surah } from './quran';

const paraLabel = (n: number) => `Para ${n} (${PARA_NAMES[n - 1].name})`;
const list = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

// Surahs many readers know by their first words ("Araital Lazi surah", "Inna Anzalna").
const OPENING_WORDS: Record<number, string> = {
  48: 'Inna Fatahna',
  67: 'Tabarakallazi',
  78: "Amma Yatasa'aloon",
  86: 'Was Samai Wat Tariq',
  87: "Sabbihisma Rabbikal A'la",
  91: 'Wash Shamsi Wa Duhaha',
  93: 'Wad Duha',
  94: 'Alam Nashrah',
  95: 'Wat Teeni Waz Zaitoon',
  96: 'Iqra Bismi Rabbika',
  97: 'Inna Anzalna',
  99: 'Iza Zulzilat',
  102: 'Alhakumut Takasur',
  103: 'Wal Asr',
  105: 'Alam Tara Kaifa',
  106: 'Li Ilafi Quraish',
  107: 'Araital Lazi',
  108: 'Inna Atainakal Kausar',
  109: 'Qul Ya Ayyuhal Kafirun',
  110: 'Iza Jaa Nasrullah',
  111: 'Tabbat Yada',
  112: 'Qul Huwallahu Ahad',
  113: 'Qul Auzu Bi Rabbil Falaq',
  114: 'Qul Auzu Bi Rabbin Nas',
};

export function aliasText(s: Surah) {
  const seen = new Set([popularName(s).toLowerCase().replace(/[-']/g, '')]);
  return [s.name, ...s.aliases]
    .map((a) => a.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('-'))
    .filter((a) => {
      const k = a.toLowerCase().replace(/[-']/g, '');
      return !seen.has(k) && seen.add(k);
    })
    .slice(0, 6);
}

export function paraText(s: Surah) {
  return s.juz.length === 1
    ? `It is in ${paraLabel(s.juz[0])}`
    : `It begins in ${paraLabel(s.juz[0])} and continues to ${paraLabel(s.juz[s.juz.length - 1])}`;
}

export function surahDescription(s: Surah, lang: Lang) {
  const t = TRANSLATIONS[lang];
  const base = `${surahTitle(s)} (${s.arabicName}) is the ${ORDINAL(s.number)} surah of the Quran, a ${s.revelation} surah with ${s.ayahCount} ayat.`;
  return lang === 'english'
    ? `Read ${surahTitle(s)} online in Arabic with English translation, transliteration and audio${pdfOf(`surah-${s.slug}`) ? ', or download the PDF' : ''}. ${base}`
    : `Read ${surahTitle(s)} in Arabic with ${t.label} translation${lang === 'bangla' ? ' and meaning' : ' (tarjuma)'} under every ayah, audio and tafsir. ${nativeCopy(s, lang).facts}`;
}

export function aboutSurah(s: Surah): string[] {
  const prev = s.number > 1 ? getSurah(s.number - 1) : null;
  const next = s.number < 114 ? getSurah(s.number + 1) : null;
  const aliases = aliasText(s);
  const pageRange = s.pages[0] === s.pages[1] ? `page ${s.pages[0]}` : `pages ${s.pages[0]}–${s.pages[1]}`;

  const p1 =
    `${surahTitle(s)} (${s.arabicName}) is the ${ORDINAL(s.number)} surah of the Holy Quran. ` +
    (s.meaning ? `Its name means "${s.meaning}". ` : '') +
    `It is a ${s.revelation} surah, ` +
    `${s.revelation === 'Makki' ? 'revealed in Makkah before the Hijrah' : 'revealed in Madinah after the Hijrah'}, ` +
    `and has ${plural(s.ayahCount, 'ayah')} in ${plural(s.rukuCount, 'ruku')}.` +
    (aliases.length ? ` It is also written as ${list(aliases.map((a) => `Surah ${a}`))}.` : '') +
    (OPENING_WORDS[s.number] ? ` Many people know it by its opening words, "${OPENING_WORDS[s.number]}".` : '');

  const p2 =
    `${paraText(s)}, and covers ${pageRange} of the standard 604-page Madani mushaf. ` +
    (prev ? `It comes after Surah ${popularName(prev)}` : 'It opens the Quran') +
    (next ? ` and before Surah ${popularName(next)}.` : ' and is the final surah of the Quran.') +
    (s.sajdaAyahs.length
      ? ` It contains ${s.sajdaAyahs.length === 1 ? 'a verse of prostration (sajdah) at ayah' : 'verses of prostration at ayat'} ${list(s.sajdaAyahs.map(String))}.`
      : '');

  return [p1, p2];
}

// How long the five recitations on the site last, from the start of their last ayah and the average ayah before it.
function minutes(s: Surah): string {
  const lasts = (TIMINGS as number[][][])[s.number - 1].map((starts) => (starts[starts.length - 1] * s.ayahCount) / (s.ayahCount - 1) / 60);
  const [lo, hi] = [Math.round(Math.min(...lasts)), Math.round(Math.max(...lasts))];
  return hi <= 1 ? 'about a minute' : lo === hi ? `about ${lo} minutes` : `about ${Math.max(lo, 1)} to ${hi} minutes`;
}

export function surahFaq(s: Surah) {
  const t = surahTitle(s);
  const items = [
    { q: `How many ayat are in ${t}?`, a: `${t} has ${plural(s.ayahCount, 'ayah')} (verses) and ${plural(s.rukuCount, 'ruku')}.` },
    { q: `Is ${t} Makki or Madani?`, a: `${t} is a ${s.revelation} surah, ${s.revelation === 'Makki' ? 'revealed in Makkah' : 'revealed in Madinah'}.` },
    { q: `How long does it take to read ${t}?`, a: `The recitations on this site take ${minutes(s)}, depending on the reciter. Reading quietly at your own pace can be faster.` },
    { q: `In which para is ${t}?`, a: `${paraText(s)}. ${t} is the ${ORDINAL(s.number)} surah of the Quran.` },
  ];
  if (s.meaning) {
    items.push({ q: `What does the name "${popularName(s)}" mean?`, a: `"${popularName(s)}" (${s.arabicName}) is usually translated as "${s.meaning}".` });
  }
  if (OPENING_WORDS[s.number]) {
    items.push({ q: `Which surah starts with "${OPENING_WORDS[s.number]}"?`, a: `"${OPENING_WORDS[s.number]}" is the opening of ${t} (${s.arabicName}), surah number ${s.number}.` });
  }
  if (s.sajdaAyahs.length) {
    items.push({
      q: `Is there a sajdah in ${t}?`,
      a: `Yes. The verse of prostration is at ayah ${list(s.sajdaAyahs.map(String))}.`,
    });
  }
  items.push({
    q: `Can I listen to ${t} online?`,
    a: `Yes. Press play at the top of the page to hear the full surah verse by verse in the voice of Mishary Rashid Alafasy, or tap Play on any ayah to start from there. The current verse is highlighted as it plays.`,
  });
  return items;
}

export function surahFacts(s: Surah) {
  return [
    ['Surah number', String(s.number)],
    ['Arabic name', s.arabicName],
    ...(s.meaning ? [['Meaning', s.meaning]] : []),
    ['Revelation', s.revelation],
    ['Ayat', String(s.ayahCount)],
    ['Rukus', String(s.rukuCount)],
    ['Para (juz)', s.juz.map((j) => ({ text: `Para ${j}`, href: paraUrl(j) }))],
    ['Mushaf pages', s.pages[0] === s.pages[1] ? String(s.pages[0]) : `${s.pages[0]}–${s.pages[1]}`],
    ['Sajdah', s.sajdaAyahs.length ? `Ayah ${s.sajdaAyahs.join(', ')}` : 'None'],
  ] as [string, string | { text: string; href: string }[]][];
}

export { surahUrl };
