// Finds ayahs by their words, in Arabic, English, Urdu, Bangla or Hindi. Exact phrases come first.
import { spell } from './arabic';
import { loadPrefs } from './settings';

export type SearchLang = 'arabic' | 'english' | 'urdu' | 'bangla' | 'hindi';
export interface Hit { s: number; a: number; lang: SearchLang; words: string[]; from: number; to: number } // words from..to match
export interface Found { exact: Hit[]; other: Hit[] }

interface Entry { s: number; a: number; words: string[]; text: string; starts: number[] }

// Arabic is compared without vowel signs, alefs, hamzas, doubled letters or spaces, because the printed
// Quran spells many words differently from how people type them (الصلوة / الصلاة, يايها / يا أيها).
const arabicWord = (w: string) =>
  spell(w)
    .replace(/ٰ[ۤٓ]?[وىيی](?=[ء-يی])/g, '') // long "a" written over a silent waw or yeh
    .replace(/ٖ(?=[ء-ي])/g, 'ي')
    .replace(/[ىیئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/[ةۃہھ]/g, 'ه')
    .replace(/ک/g, 'ك')
    .replace(/[^ب-غف-ي]/g, '');

const otherWord = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[هۀ]/g, 'ہ')
    .replace(/[̀-ًͯ-ٰٟ]/g, '')
    .replace(/[^\p{L}\p{N}\p{Mc}\p{Mn}]/gu, '');

function entry(text: string, lang: SearchLang, s = 0, a = 0): Entry {
  const words = text.split(/[\s—–]+|-(?=\p{L})/u).filter(Boolean);
  const starts: number[] = [];
  let out = '';
  for (const w of words) {
    if (lang === 'arabic') {
      const n = arabicWord(w);
      // A letter repeated across the gap counts once, so the next word may start on the last letter.
      starts.push(n && out.endsWith(n[0]) ? out.length - 1 : out.length);
      for (const c of n) if (!out.endsWith(c)) out += c;
    } else {
      const n = otherWord(w);
      if (n && out) out += ' ';
      starts.push(out.length);
      out += n;
    }
  }
  return { s, a, words, text: out, starts };
}

const cache = new Map<string, Promise<Entry[]>>();
function index(lang: SearchLang) {
  const file = (lang === 'urdu' && loadPrefs().urdu) || lang; // in the Urdu translation being read
  if (!cache.has(file)) {
    const job = fetch(`/search/${file}.json`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return ((await r.json()) as string[][]).flatMap((ayahs, i) => ayahs.map((t, j) => entry(t, lang, i + 1, j + 1)));
    });
    job.catch(() => cache.delete(file));
    cache.set(file, job);
  }
  return cache.get(file)!;
}

function match(entries: Entry[], query: string, lang: SearchLang, strict: boolean): Found {
  const found: Found = { exact: [], other: [] };
  const q = entry(query, lang);
  if (q.text.length < (lang === 'arabic' ? 2 : 3)) return found;
  const tokens = query.split(/\s+/).map((w) => entry(w, lang).text).filter((t) => t.length > 1);
  for (const e of entries) {
    const hit = (from: number, to: number): Hit => ({ s: e.s, a: e.a, lang, words: e.words, from, to });
    let at = e.text.indexOf(q.text);
    for (; at >= 0; at = e.text.indexOf(q.text, at + 1)) {
      let from = e.starts.lastIndexOf(at); // a phrase starts where a word starts
      const end = at + q.text.length;
      const whole = end === e.text.length || e.starts.includes(end) || e.starts.includes(end + 1) || (lang === 'arabic' && e.starts.includes(end - 1));
      // "and" / "so" is written as part of the next Arabic word: وَاَقِیْمُوا is found by اقيموا
      if (from < 0 && lang === 'arabic' && /[وف]/.test(e.text[at - 1] ?? '')) from = e.starts.lastIndexOf(at - 1);
      if (from < 0 || (strict && !whole)) continue;
      let to = from;
      while (to + 1 < e.words.length && e.starts[to + 1] < end) to++;
      found.exact.push(hit(from, to));
      break;
    }
    if (at < 0 && !strict && tokens.length > 1 && tokens.every((t) => e.starts.some((i) => e.text.startsWith(t, i)))) found.other.push(hit(0, -1));
  }
  return found;
}

// Quotation marks ask for the exact words only.
export async function searchText(raw: string): Promise<Found> {
  const quoted = /^["“”«„'](.+?)["“”»']?$/u.exec(raw.trim());
  const query = (quoted?.[1] ?? raw).trim();
  const run = async (lang: SearchLang) => match(await index(lang), query, lang, !!quoted);
  if (/[ঀ-৿]/.test(query)) return run('bangla');
  if (/[ऀ-ॿ]/.test(query)) return run('hindi');
  if (!/[؀-ۿ]/.test(query)) return run('english');
  if (/[ٹڈڑںےگچپژ]/.test(query)) return run('urdu');
  const arabic = await run('arabic');
  return arabic.exact.length ? arabic : run('urdu').then((u) => (u.exact.length || !arabic.other.length ? u : arabic));
}
