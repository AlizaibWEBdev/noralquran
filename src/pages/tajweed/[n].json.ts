// Tajweed colours of one surah, fetched only by readers who turn them on.
import type { APIRoute } from 'astro';
import TAJWEED from '../../data/tajweed.json';

export const getStaticPaths = () => TAJWEED.map((ayahs, i) => ({ params: { n: String(i + 1) }, props: { ayahs } }));

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props.ayahs), { headers: { 'Content-Type': 'application/json' } });
