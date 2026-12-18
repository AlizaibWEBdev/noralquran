import { SITE, getSurahs, isAyahIndexable, surahUrl, ayahUrl, manzilUrl, paraUrl, getRukus, rukuUrl, translitUrl } from './quran';
import { TOPICS, topicUrl } from './topics';
import { PROPHETS, prophetUrl } from './prophets';
import { NATIVE_LANGS, hubUrl } from './native';
import { COLLECTIONS, CANONICAL_OVERRIDES } from './collections';
import { ZAKAT_PAGES } from './zakat';

// When the pages last really changed. Google ignores dates that move with every build, so edit it by hand.
const LAST_CHANGED = '2026-12-17';
// Pages added after LAST_CHANGED, with the day they went live.
const ADDED: Record<string, string> = Object.fromEntries(['/tools', '/quran-khatam-planner', '/qibla-direction', '/tasbih-counter', '/hijri-date-converter', ...ZAKAT_PAGES.map((p) => `/${p.slug}-calculator`)].map((p) => [p, '2026-12-18']));
const lastmod = (p: string) => ADDED[p] ?? LAST_CHANGED;

export const SITEMAPS: Record<string, () => string[]> = {
  pages: () => ['/', '/para', '/about', '/tools', '/quran-khatam-planner', '/qibla-direction', '/tasbih-counter', '/hijri-date-converter', ...ZAKAT_PAGES.map((p) => `/${p.slug}-calculator`), '/surah-list', '/makki-surahs', '/madani-surahs', '/juz-amma-surah-list', '/quran-in-english', '/quran-transliteration', '/quran-facts', '/when-to-read-surahs', '/15-line-quran', '/13-line-quran', ...NATIVE_LANGS.map(hubUrl), ...COLLECTIONS.map((c) => `/${c.slug}`), ...Array.from({ length: 30 }, (_, i) => paraUrl(i + 1)), ...Array.from({ length: 7 }, (_, i) => manzilUrl(i + 1))],
  surahs: () => getSurahs().map((s) => surahUrl(s)),
  translations: () => getSurahs().flatMap((s) => NATIVE_LANGS.map((l) => surahUrl(s, l))),
  transliteration: () => getSurahs().map(translitUrl),
  rukus: () => getSurahs().filter((s) => s.rukuCount > 1).flatMap((s) => getRukus(s).map((_, i) => rukuUrl(s, i + 1))),
  topics: () => ['/quran-verses-about', ...TOPICS.map(topicUrl), '/prophets-in-quran', ...PROPHETS.map(prophetUrl)],
  // Only ayah pages that pass the thin-content gate, and are their own canonical.
  ayat: () =>
    getSurahs().flatMap((s) =>
      s.ayahs
        .filter((a) => !CANONICAL_OVERRIDES[`${s.number}:${a.number}`] && isAyahIndexable(s.number, a.number))
        .map((a) => ayahUrl(s, a.number)),
    ),
};

const xml = (body: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });

export const urlset = (paths: string[]) =>
  xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
      .map((p) => `<url><loc>${SITE}${p === '/' ? '/' : p}</loc><lastmod>${lastmod(p)}</lastmod></url>`)
      .join('\n')}\n</urlset>`,
  );

export const sitemapIndex = () =>
  xml(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(SITEMAPS)
      .map((name) => `<sitemap><loc>${SITE}/sitemap-${name}.xml</loc><lastmod>${SITEMAPS[name]().map(lastmod).sort().at(-1)}</lastmod></sitemap>`)
      .join('\n')}\n</sitemapindex>`,
  );
