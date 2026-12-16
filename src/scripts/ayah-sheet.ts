// Tapping an ayah (or its "more" button) slides up a sheet with its options and tafsir.
// The tafsir is read from the ayah's own page, so nothing is published twice.
import { firstPart, partsOf } from './pages';
import { loadPrefs, savePrefs } from './settings';

const sheet = document.getElementById('ayah-sheet') as HTMLDialogElement | null;
const root = document.documentElement;

interface Tafsir { author: string; on: string; html: Element | null }

const pages = new Map<string, Promise<Document>>();
function page(url: string) {
  if (!pages.has(url)) {
    const job = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return new DOMParser().parseFromString(await r.text(), 'text/html');
    });
    job.catch(() => pages.delete(url));
    pages.set(url, job);
  }
  return pages.get(url)!;
}

// Commentary on a group of ayahs is printed on the page of the first; follow it there.
async function tafsirOf(url: string): Promise<Tafsir[]> {
  const entries = [...(await page(url)).querySelectorAll<HTMLElement>('[data-tafsir]')];
  return Promise.all(
    entries.map(async (entry) => {
      const author = entry.dataset.tafsir!;
      const home = entry.dataset.see ? (await page(entry.dataset.see)).querySelector(`[data-tafsir="${author}"]`) : entry;
      return { author, on: entry.dataset.on ?? '', html: home?.querySelector('.prose-tafsir') ?? null };
    }),
  );
}

if (sheet) {
  const get = (id: string) => document.getElementById(`ayah-sheet-${id}`)!;
  const body = sheet.querySelector<HTMLElement>('.overflow-y-auto')!;
  const tallBtn = sheet.querySelector<HTMLElement>('[data-tall]')!;
  let selected: HTMLElement | null = null;
  let opener: HTMLElement | null = null;

  const unselect = () => document.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
  const setTall = (on: boolean) => {
    sheet.classList.toggle('is-tall', on);
    tallBtn.setAttribute('aria-expanded', String(on));
    tallBtn.setAttribute('aria-label', on ? 'Make shorter' : 'Make taller');
  };
  sheet.addEventListener('close', () => {
    unselect();
    selected = null;
    setTall(false);
    opener?.focus({ preventScroll: true });
    opener = null;
  });

  const message = (text: string) => {
    const p = document.createElement('p');
    p.className = 'py-4 text-muted';
    p.textContent = text;
    get('tafsir').replaceChildren(p);
  };

  async function showTafsir(ayah: HTMLElement) {
    get('tabs').replaceChildren();
    get('tabs').hidden = true;
    message('Loading…');
    let all: Tafsir[];
    try {
      all = (await tafsirOf(ayah.dataset.url!)).filter((t) => t.html);
    } catch {
      if (ayah === selected) message('The tafsir could not load. Check your connection.');
      return;
    }
    if (ayah !== selected) return; // another ayah was tapped meanwhile
    if (!all.length) return message('There is no tafsir for this ayah yet.');
    const tabs = all.map((t) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.role = 'tab';
      tab.textContent = t.author;
      tab.addEventListener('click', () => {
        savePrefs({ tafsir: t.author });
        pick(t);
      });
      return tab;
    });
    const pick = (t: Tafsir) => {
      tabs.forEach((tab, i) => tab.setAttribute('aria-selected', String(all[i] === t)));
      const text = document.importNode(t.html!, true);
      const note = document.createElement('p');
      note.className = 'mt-3 text-sm font-semibold text-muted';
      note.textContent = t.on && `On ayat ${t.on}`;
      get('tafsir').replaceChildren(note, text);
    };
    get('tabs').append(...tabs);
    get('tabs').hidden = false;
    pick(all.find((t) => t.author === loadPrefs().tafsir) ?? all[0]);
  }

  // The Arabic view has no translation on screen, so give it here.
  function showMeaning(ayah: HTMLElement) {
    const copies = root.classList.contains('mushaf') ? [...ayah.querySelectorAll('.translation')].map((t) => t.cloneNode(true) as HTMLElement) : [];
    copies.forEach((t) => (t.className += ' px-2'));
    get('meaning').replaceChildren(...copies);
  }

  function open(ayah: HTMLElement) {
    unselect();
    selected = ayah;
    partsOf(ayah).forEach((n) => n.classList.add('is-selected'));
    const key = ayah.dataset.ayah!;
    for (const name of ['play', 'bookmark', 'share', 'report']) sheet!.querySelector<HTMLElement>(`[data-${name}]`)!.dataset[name] = key;
    get('h').textContent = ayah.dataset.label!;
    (get('page') as HTMLAnchorElement).href = ayah.dataset.url!;
    document.dispatchEvent(new Event('ayahsheet')); // lets the player and bookmarks paint their buttons
    body.scrollTop = 0;
    showMeaning(ayah);
    showTafsir(ayah);
    if (!sheet!.open) sheet!.show();
    // Keep the ayah in view above the sheet.
    const free = innerHeight - sheet!.offsetHeight;
    const { top, bottom } = firstPart(ayah).getBoundingClientRect();
    if (bottom > free - 8 || top < 60) scrollBy({ top: top - Math.max(64, free * 0.35), behavior: 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('dialog, #player, #bottom-nav, #toast')) return;
    const piece = target.closest<HTMLElement>('[data-of]');
    const ayah = piece ? document.querySelector<HTMLElement>(`[data-ayah="${piece.dataset.of}"]`) : target.closest<HTMLElement>('.ayah-list [data-ayah]');
    const more = target.closest<HTMLElement>('[data-more]');
    // Let people select text, use links, and open the ayah page in a new tab.
    if (!ayah || e.ctrlKey || e.metaKey || e.shiftKey || (!more && (target.closest('a, button') || !getSelection()?.isCollapsed))) {
      if (sheet.open) {
        sheet.close();
        e.preventDefault(); // this tap only closes the sheet, see full-screen.ts
      }
      return;
    }
    e.preventDefault();
    if (ayah === selected) return sheet.close();
    open(ayah);
    opener = more && e.detail === 0 ? more : null; // opened from the keyboard
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && sheet.open && !document.querySelector('dialog:modal') && sheet.close());

  // Drag the top of the sheet: up for the tall size, down for the short one, then away.
  const grip = sheet.querySelector<HTMLElement>('[data-grip]')!;
  let from: number | null = null;
  grip.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('[data-close]')) return;
    from = e.clientY;
    grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', (e) => from !== null && (sheet.style.translate = `0 ${Math.max(0, e.clientY - from)}px`));
  const drop = (e: PointerEvent) => {
    if (from === null) return;
    const moved = e.clientY - from;
    from = null;
    sheet.style.translate = '';
    const tall = sheet.classList.contains('is-tall');
    if (moved > 60) tall ? setTall(false) : sheet.close();
    else if (moved < -20) setTall(true);
    else if (Math.abs(moved) < 6 && e.type === 'pointerup') setTall(!tall);
  };
  grip.addEventListener('pointerup', drop);
  grip.addEventListener('pointercancel', drop);
  tallBtn.addEventListener('click', (e) => e.detail === 0 && setTall(!sheet.classList.contains('is-tall'))); // keyboard
}
