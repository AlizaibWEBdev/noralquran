// Every ayah in one language, by surah, for phrase search. Fetched when someone first searches for words.
import type { APIRoute } from 'astro';
import { TRANSLATIONS, getSurahs, type Ayah, type Lang } from '../../lib/quran';

const TEXT: Record<string, (a: Ayah) => string> = {
  arabic: (a) => a.indopak.text,
  jalandhry: (a) => a.jalandhry,
  ...Object.fromEntries((Object.keys(TRANSLATIONS) as Lang[]).map((l) => [l, (a: Ayah) => a[l]])),
};

export const getStaticPaths = () => Object.keys(TEXT).map((lang) => ({ params: { lang } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(getSurahs().map((s) => s.ayahs.map(TEXT[params.lang!]))), { headers: { 'Content-Type': 'application/json' } });
