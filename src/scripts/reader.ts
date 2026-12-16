// Tracks the ayah being read: reader bar position, progress line, "continue reading", sharing.
import { firstPart, partsOf, showAyah, shownAyahs } from './pages';
import { readLast, saveLast } from './last-read';
import { spell } from './arabic';
import { toast } from './toast';

const root = document.documentElement;
const jump = document.getElementById('ayah-jump') as HTMLSelectElement | null;
const ayahs = [...document.querySelectorAll<HTMLElement>('.ayah-list [data-ayah]')];

function goTo(node: HTMLElement) {
  showAyah(node);
  firstPart(node).scrollIntoView({ block: 'start', behavior: 'instant' });
  for (const part of partsOf(node)) {
    part.classList.remove('is-target');
    void part.offsetWidth; // restart the highlight
    part.classList.add('is-target');
  }
}

if (jump && ayahs.length) {
  const manySurahs = new Set(ayahs.map((n) => n.dataset.ayah!.split(':')[0])).size > 1;
  const short = (key: string) => (manySurahs ? key : key.split(':')[1]);
  ayahs.forEach((n) => jump.add(new Option(manySurahs ? n.dataset.ayah! : `Ayah ${short(n.dataset.ayah!)}`)));

  // Remember the place only once the reader has actually moved, so opening a page does not overwrite it.
  let moved = false;
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(type, () => (moved = true), { passive: true, once: true });
  jump.addEventListener('change', () => {
    moved = true;
    goTo(ayahs[jump.selectedIndex]);
    jump.blur(); // a focused control keeps the bar on screen
  });
  const canResume = /^\/(surah|para|manzil)\//.test(location.pathname);

  const previous = readLast();
  const resume = document.getElementById('resume') as HTMLAnchorElement | null;
  if (resume && previous && !location.hash && previous.url.split('#')[0] === location.pathname) {
    if (ayahs.findIndex((n) => n.dataset.ayah === previous.key) > 0) {
      resume.href = previous.url;
      resume.textContent = `Continue from ayah ${short(previous.key)}`;
      resume.hidden = false;
    }
  }

  jump.hidden = ayahs.length < 2;
  const progress = document.getElementById('progress')!;
  let current = -1;
  const setCurrent = (i: number) => {
    if (i === current) return;
    current = i;
    const node = ayahs[i];
    root.dataset.current = node.dataset.ayah;
    jump.selectedIndex = i;
    progress.style.transform = `scaleX(${(i + 1) / ayahs.length})`;
    if (moved && canResume) saveLast({ key: node.dataset.ayah!, label: node.dataset.label!, url: `${location.pathname}#${node.id}` });
  };

  // The bars (top, bottom menu, listen button) slide away while reading on and return on the first scroll back up.
  const bar = document.getElementById('reader-bar')!;
  let lastY = scrollY;
  const slideBar = () => {
    const dy = scrollY - lastY;
    if (Math.abs(dy) < 6) return;
    root.classList.toggle('bars-away', dy > 0 && scrollY > 160 && !bar.contains(document.activeElement));
    lastY = scrollY;
  };

  // Current ayah = last one whose top has passed just below the reader bar. Tops are in order, so bisect.
  let queued = false;
  const update = () => {
    queued = false;
    slideBar();
    const shown = shownAyahs();
    let lo = 0;
    let hi = shown.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (firstPart(shown[mid]).getBoundingClientRect().top <= 120) lo = mid;
      else hi = mid - 1;
    }
    setCurrent(ayahs.indexOf(shown[lo]));
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', queue, { passive: true });
  document.addEventListener('arabicchange', queue);
  update();

  const fromHash = () => {
    const node = location.hash.startsWith('#ayah-') ? document.getElementById(location.hash.slice(1)) : null;
    if (node) goTo(node);
  };
  addEventListener('hashchange', fromHash);
  // Web fonts change line heights, so settle on the target once they are in.
  if (location.hash) document.fonts.ready.then(() => !moved && fromHash());
}

// ---- Share / copy ----
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-share]');
  if (!btn) return;
  const ayah = document.querySelector<HTMLElement>(`[data-ayah="${btn.dataset.share}"]`)!;
  const translation = ayah.querySelector('.translation')?.textContent?.trim();
  const arabic = spell(ayah.querySelector('.ar-text')!.textContent!).trim();
  const text = [arabic, translation, `${ayah.dataset.label} (${ayah.dataset.ayah})`].filter(Boolean).join('\n\n');
  const url = new URL(ayah.dataset.url!, location.origin).href;
  // Phones get the native share sheet; on desktop copying is more useful.
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    await navigator.share({ text, url }).catch(() => {});
    return;
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('Ayah copied');
  } catch {
    toast('Could not copy. Your browser blocked it.');
  }
});
