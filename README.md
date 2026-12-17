# Nur al-Quran

Static Quran reader at [nural-quran.com](https://nural-quran.com), built with Astro and deployed on Vercel.
Every page is pre-rendered HTML with the full Arabic text, translation and metadata, so search engines can index it without running JavaScript.

## Commands

| Command | What it does |
| --- | --- |
| `npm run sync-data` | Downloads Quran text, translations, audio links and tafsir into `data/` (skips files already present; `--force` re-downloads) |
| `node scripts/make-indopak.mjs` | Regenerates and re-checks `src/data/indopak.json` (only if the source text changes) |
| `node scripts/make-lines.mjs` | Regenerates the 15- and 13-line page layouts (`src/data/indopak-lines*.json`); fails unless every page is full |
| `node scripts/make-tajweed.mjs` | Regenerates the tajweed colours (`src/data/tajweed.json`) |
| `node scripts/make-timings.mjs` | Regenerates the start time of each ayah in the recitations (`src/data/timings.json`) |
| `npm run dev` | Local dev server |
| `npm run build` | Runs `sync-data`, then builds `dist/` (~6,600 pages, ~1.5 min) |
| `npm run redirects` | Regenerates `vercel.json` after editing slugs or aliases in `src/lib/names.ts` |
| `python -I scripts/audit-dist.py` | SEO audit of `dist/`: broken links, duplicate titles/descriptions, H1s, sitemap vs. noindex |

Requires Node 22.12+.

## Pages

| URL | Count | Content |
| --- | --- | --- |
| `/` | 1 | All surahs, paras, collections |
| `/surah/yaseen` | 114 | Arabic, transliteration, English (Saheeh International), facts, FAQ, audio |
| `/surah/yaseen/urdu`, `/bangla`, `/hindi` | 342 | Arabic with Urdu (Kanzul Iman), Bangla (Muhiuddin Khan) or Hindi (Farooq Khan) translation; page text in that language (`src/lib/native.ts`) |
| `/quran-with-urdu-translation`, `-bangla-`, `-hindi-` | 3 | All surahs in one translation |
| `/surah/yaseen/ayat-1` | 6,236 | One verse in all four translations + tafsir (Ibn Kathir, Ma'ariful Qur'an, Tazkirul Quran) |
| `/para`, `/para/1`–`/para/30` | 31 | Each juz with Urdu + English translation |
| `/manzil/1`–`/manzil/7` | 7 | Each manzil, Arabic only |
| `/surah/yaseen/transliteration` | 114 | Arabic with the text in English letters |
| `/surah/yaseen/ruku-1` | ~520 | One ruku with Urdu + English, for surahs with more than one |
| `/quran-verses-about/patience` | 33 + list | Verses by subject (`src/lib/topics.ts`) |
| `/prophets-in-quran/musa` | 25 + list | Every verse naming a prophet, found in the text and checked against a known count (`src/lib/prophets.ts`) |
| `/surah-list`, `/makki-surahs`, `/madani-surahs` | 3 | Tables of surahs |
| `/ayatul-kursi`, `/panj-surah`, `/last-2-ayat-baqarah`, `/rabbana-duas`, … | 20 | Curated collections and passages (`src/lib/collections.ts`) |

Slugs use the spelling people search for most (`yaseen`, `rahman`, `juma`). Other spellings and surah numbers 301-redirect to the canonical URL (`/surah/yasin`, `/surah/36` → `/surah/yaseen`), and `/juz/N` → `/para/N`.

## Arabic text

Readers see the **IndoPak** script by default (the print used in Pakistan, India and Bangladesh). The Madinah (Uthmani) text is an option in the reading settings and is fetched from `/madinah/N.json` only when chosen.

`src/data/indopak.json` is committed on purpose, so the Quran text cannot change between builds. It comes from Quran.com's IndoPak text with two kinds of edits, both listed in `scripts/make-indopak.mjs`: font-only glyphs that stand for letters are spelled with real letters, and 16 slips in letters, vowels or waqf signs are corrected where at least two other editions agree against the source. The script fails if any ayah's letters differ from the Madinah text.

The Urdu font `src/fonts/noto-nastaliq-urdu.woff2` is Noto Nastaliq Urdu under the SIL Open Font License.

The font `src/fonts/indopak.woff2` is by Ayman Siddiqui for QuranWBW.com and Quran.com. It is offered for non-commercial use with credit and must not be modified or sold.

## Reading pages

Surahs, paras and manzils open as printed pages, three at a time (`PAGES_AT_ONCE` in `src/scripts/pages.ts`). The layout is 15 lines (610 pages) or 13 lines (847 pages), chosen in the settings.

## Audio

A surah plays as one recording from MP3Quran.net, so there is no gap between ayahs. `/timings/N.json` holds the second each ayah starts at for the five reciters; the player uses it to move the highlight and to jump. Reciter order is the same in `Settings.astro`, `player.ts` and the timings.

## Translations

Urdu pages carry Kanzul Iman. Readers can switch to Jalandhry in the settings; that text is fetched from `/urdu/jalandhry/N.json` only when chosen.

## Reading controls

Tapping an ayah opens a sheet with its options and tafsir (`src/scripts/ayah-sheet.ts` reads the tafsir from the ayah's own page). Tapping beside the text, the bar button or the F key hides every bar (`full-screen.ts`). On phones, holding a finger on the Arabic page shows a round glass that enlarges the words under it (`glass.ts`). The screen stays on while reading or listening (`awake.ts`).

## App and offline reading

The site can be installed. `public/sw.js` keeps the last 300 pages a reader opened, with their fonts and scripts, for reading without a connection; recitations are not kept. It runs in production builds only (`npm run build`, then `npx astro preview`). Change the names `pages-1` and `files-1` (also in `src/pages/offline.astro`) to drop what readers have stored.

## Mistake reports

Set `PUBLIC_REPORT_URL` to a form endpoint that accepts JSON (e.g. Formspree) to receive reports directly. Without it, the report button opens a prefilled email to the address in `src/scripts/report.ts`.

## Design

All colours are tokens at the top of `src/styles/global.css`, one block per theme (light, sepia, dark). Reader preferences live in `localStorage` under `nur_prefs` and `theme`.

## Thin-content rule for ayah pages

Neighbouring ayahs often share one block of tafsir (e.g. Ibn Kathir explains 36:1–7 together). That commentary is shown in full only on the first ayah of its group; the others link to it.

An ayah page is **indexed** only if it carries at least 250 words of commentary that appears on no other page (`MIN_OWNED_TAFSIR_WORDS` in `src/lib/quran.ts`). Pages below that are still live for readers but are `noindex, follow` and left out of the sitemap. The same function drives both the robots tag and the sitemap, so they cannot disagree.

The source API sometimes returns a neighbouring group's tafsir for a verse it does not cover; those entries are dropped at build time.

## Sitemap dates

After a real change to page content, update `LAST_CHANGED` in `src/lib/sitemap.ts`. Leave it alone for design changes.

## After deploying

1. In Google Search Console, submit `https://nural-quran.com/sitemap.xml`.
2. Use URL Inspection → Request indexing for the homepage and the highest-value pages (e.g. `/surah/yaseen`, `/surah/mulk`, `/ayatul-kursi`, `/panj-surah`, `/para/1`).
3. Watch Pages → "Why pages aren't indexed". "Excluded by noindex" for ayah pages is expected.
