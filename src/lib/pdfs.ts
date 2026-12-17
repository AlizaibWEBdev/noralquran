import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

// The PDF made for a page by scripts/make-pdfs.mjs, if there is one.
export function pdfOf(name: string): { url: string; size: string } | null {
  const file = path.resolve(process.cwd(), 'public/pdf', `${name}.pdf`);
  if (!existsSync(file)) return null;
  const kb = statSync(file).size / 1024;
  return { url: `/pdf/${name}.pdf`, size: kb < 1000 ? `${Math.round(kb / 10) * 10} KB` : `${(kb / 1024).toFixed(1)} MB` };
}
