import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nural-quran.com',
  trailingSlash: 'never',
  build: {
    // /surah/yaseen.html served as /surah/yaseen (vercel.json cleanUrls)
    format: 'file',
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  // Load a page on hover/touch so the next surah opens instantly.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
  },
});
