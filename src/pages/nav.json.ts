// Compact index for the "Go to" dialog. Fetched once, when the dialog first opens.
import { getParas, getSurahs, popularName } from '../lib/quran';

export const GET = () =>
  new Response(
    JSON.stringify({
      surahs: getSurahs().map((s) => ({ n: s.number, slug: s.slug, name: popularName(s), ar: s.arabicName, meaning: s.meaning ?? '', count: s.ayahCount, alt: [s.name, ...s.aliases].join(' ') })),
      paras: getParas().map((p) => ({ n: p.number, name: p.name, ar: p.arabic })),
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
