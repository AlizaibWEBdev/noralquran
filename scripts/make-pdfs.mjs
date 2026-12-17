// Writes public/pdf/*.pdf, the printed Quran pages of the surahs people look for as PDF. Needs Microsoft Edge or Chrome.
//   npm run build, then: node scripts/make-pdfs.mjs [slug ...]
// Pages that have a file here show a download button (src/lib/pdfs.ts). Run again only if the page design or text changes.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/pdf');
const PORT = 4398;
const SURAHS = ['fatiha', 'baqarah', 'yusuf', 'kahf', 'maryam', 'sajdah', 'yaseen', 'ghafir', 'dukhan', 'muhammad', 'fath', 'rahman', 'waqiah', 'juma', 'taghabun', 'mulk', 'jinn', 'muzammil', 'naba', 'inshiqaq', 'tariq', 'ala', 'ghashiyah', 'fajr', 'duha'];
const PAGES = ['4-qul', 'manzil', 'last-2-ayat-baqarah', 'ayatul-kursi'];
const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('Set BROWSER_PATH to Edge or Chrome');

const wanted = process.argv.slice(2);
const jobs = [...SURAHS.map((s) => [`surah/${s}`, `surah-${s}`]), ...PAGES.map((p) => [p, p])].filter(([, f]) => !wanted.length || wanted.includes(f));
mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, [path.join(root, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(PORT)], { cwd: root, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) {
    if (await fetch(`http://localhost:${PORT}/`).then((r) => r.ok, () => false)) break;
    if (i > 40) throw new Error('The preview server did not start. Run npm run build first.');
    await new Promise((r) => setTimeout(r, 500));
  }
  for (const [page, file] of jobs) {
    const pdf = path.join(out, `${file}.pdf`);
    // The browser sometimes hangs on exit, so each try gets its own profile and a short limit.
    for (let attempt = 1; ; attempt++) {
      const profile = mkdtempSync(path.join(os.tmpdir(), 'quran-pdf-'));
      try {
        execFileSync(browser, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, '--no-pdf-header-footer', '--virtual-time-budget=20000', `--print-to-pdf=${pdf}`, `http://localhost:${PORT}/${page}`], { stdio: 'ignore', timeout: 60000 });
        break;
      } catch (e) {
        if (attempt === 3) throw e;
      }
    }
    console.log(file, `${Math.round(statSync(pdf).size / 1024)} KB`);
  }
} finally {
  server.kill();
}
