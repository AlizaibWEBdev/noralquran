// Jalandhry's Urdu translation of one surah, fetched only by readers who choose it in settings.
import type { APIRoute } from 'astro';
import { getSurahs } from '../../../lib/quran';

export const getStaticPaths = () => getSurahs().map((s) => ({ params: { n: String(s.number) }, props: { ayahs: s.ayahs.map((a) => a.jalandhry) } }));

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props.ayahs), { headers: { 'Content-Type': 'application/json' } });
