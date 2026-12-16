// Writes src/data/timings.json: the second each ayah starts at in the five reciters' surah recordings.
// Times come from MP3Quran.net. Those that were off (the wrong ayah would light up) are replaced from
// timing-fixes.json, measured by finding the ayah's own recording inside the surah recording.
// Ayah 1 starts at 0, so that the Bismillah before it is heard.
import { readFile, writeFile } from 'node:fs/promises';

const READS = [123, 4, 86, 92, 89]; // Alafasy, Shatri, Qatami, Dosari, Rifai: the order used in Settings and player.ts
const surahs = JSON.parse(await readFile(new URL('../data/meta.json', import.meta.url), 'utf8')).surahs.references;
const fixes = JSON.parse(await readFile(new URL('timing-fixes.json', import.meta.url), 'utf8'));

async function starts(reciter, surah, ayahs) {
  const res = await fetch(`https://www.mp3quran.net/api/v3/ayat_timing?surah=${surah}&read=${READS[reciter]}`);
  if (!res.ok) throw new Error(`Surah ${surah}, read ${READS[reciter]}: HTTP ${res.status}`);
  const times = (await res.json()).filter((t) => t.ayah > 0);
  const name = `Surah ${surah}, read ${READS[reciter]}`;
  if (times.length !== ayahs || times.some((t, i) => t.ayah !== i + 1)) throw new Error(`${name}: expected ${ayahs} ayahs`);
  const out = times.map((t, i) => (i === 0 ? 0 : (fixes[reciter][`${surah}:${t.ayah}`] ?? Math.round(t.start_time / 10) / 100)));
  if (out.some((t, i) => i > 0 && t <= out[i - 1])) throw new Error(`${name}: times out of order`);
  return out;
}

const result = [];
for (const { number, numberOfAyahs } of surahs) {
  result.push(await Promise.all(READS.map((_, r) => starts(r, number, numberOfAyahs))));
}
await writeFile(new URL('../src/data/timings.json', import.meta.url), JSON.stringify(result) + '\n');
console.log(`${result.length} surahs, ${fixes.reduce((n, f) => n + Object.keys(f).length, 0)} corrected times.`);
