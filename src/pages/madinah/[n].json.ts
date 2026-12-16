// Madinah (Uthmani) text of one surah, fetched only by readers who choose that script in settings.
import type { APIRoute } from 'astro';
import { getSurahs } from '../../lib/quran';

export const getStaticPaths = () => getSurahs().map((s) => ({ params: { n: String(s.number) }, props: { ayahs: s.ayahs.map((a) => a.arabic) } }));

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props.ayahs), { headers: { 'Content-Type': 'application/json' } });
