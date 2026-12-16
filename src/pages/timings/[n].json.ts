// When each ayah of a surah starts in the five reciters' recordings, in seconds. Fetched on first play.
import type { APIRoute } from 'astro';
import TIMINGS from '../../data/timings.json';

export const getStaticPaths = () => TIMINGS.map((reciters, i) => ({ params: { n: String(i + 1) }, props: { reciters } }));

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props.reciters), { headers: { 'Content-Type': 'application/json' } });
