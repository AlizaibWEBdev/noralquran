// Lays out the reading pages, a few printed pages at a time so even Al-Baqarah opens at once.
// "Arabic" view: printed IndoPak mushaf pages (15 or 13 lines), every line starting and ending on the same
// word as in print, built in the browser from the ayahs already in the document; data-lines15/13 on each
// ayah say where its lines begin (see scripts/make-lines.mjs). Other views show the same ayahs as a list.
const root = document.documentElement;
const ayahs = [...document.querySelectorAll<HTMLElement>('.ayah-list [data-ayah]')];
const host = document.getElementById('mushaf-pages');

const PAGES_AT_ONCE = 3;

// A run of words of one ayah on one printed line.
interface Piece { ayah: HTMLElement; first: boolean; page: string; line: string; from: number; to: number | undefined }
let sheets: Piece[][] = []; // the printed pages of this document, in order
let sheetOf = new Map<HTMLElement, number>(); // the page each ayah begins on
let perPage = '';
let start = 0; // first page on screen

const parts = new Map<string, HTMLElement[]>();

export const isPaged = () => root.classList.contains('paged');

// Every element currently showing an ayah: its block, or its pieces on the printed lines.
export const partsOf = (ayah: HTMLElement): HTMLElement[] => (isPaged() && parts.get(ayah.dataset.ayah!)) || [ayah];
export const firstPart = (ayah: HTMLElement) => partsOf(ayah)[0];

function make(tag: string, cls: string, text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

type Info = { surahs: Record<string, string>; paras: Record<string, string> };
const info: Info = JSON.parse(host?.dataset.info ?? '{}');
const digits = (n: string | number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

function arabic(cls: string, text: string) {
  const node = make('span', `arabic-name ${cls}`, text);
  node.lang = 'ar';
  return node;
}

// What print writes beside a line: quarters of the para, sajdahs and rukus.
const QUARTERS: Record<string, string> = { '\uF64C': 'ربع', '\uF64D': 'نصف', '\uF64E': 'ثلثة', '\uF64F': 'ثلثة' };
function margin(ayah: HTMLElement) {
  const notes: HTMLElement[] = [];
  const quarter = /[\uF64C-\uF64F]/.exec(ayah.querySelector('.arabic')!.textContent!);
  if (quarter) notes.push(arabic('note', QUARTERS[quarter[0]]));
  if ('sajda' in ayah.dataset) notes.push(arabic('note', 'سجدة'));
  if (ayah.dataset.ruku) {
    const [n, ayat] = ayah.dataset.ruku.split('.');
    const mark = make('span', 'ruku');
    mark.append(make('i', '', digits(n)), arabic('', 'ع'), make('i', '', digits(ayat)));
    notes.push(mark);
  }
  return notes;
}

const listOf = (ayah: HTMLElement) => ayah.closest<HTMLElement>('.ayah-list')!;
const openingOf = (list: HTMLElement) => list.parentElement!.querySelector<HTMLElement>('.opening');
const startsList = (ayah: HTMLElement) => listOf(ayah).querySelector('[data-ayah]') === ayah;

function plan(lines: string) {
  perPage = lines;
  sheets = [];
  sheetOf = new Map();
  let pageNo = '';
  for (const ayah of ayahs) {
    const breaks = ayah.dataset[`lines${lines}`]!.split(' ').map((b) => b.split('.'));
    breaks.forEach(([page, line, from], i) => {
      // A new passage (collections) starts a new sheet even if it is from the same printed page.
      if (page !== pageNo || (!i && startsList(ayah) && !listOf(ayah).dataset.surahName)) sheets.push([]);
      pageNo = page;
      if (!i) sheetOf.set(ayah, sheets.length - 1);
      sheets.at(-1)!.push({ ayah, first: !i, page, line, from: Number(from), to: breaks[i + 1] && Number(breaks[i + 1][2]) });
    });
  }
}

function buildSheet(pieces: Piece[]) {
  const { ayah: top, page } = pieces[0];
  const sheet = make('section', 'mushaf-page');
  sheet.setAttribute('aria-label', `Page ${page}`);
  sheet.classList.toggle('is-opening', OPENING.includes(page));
  const head = make('div', 'mushaf-head');
  const surah = top.dataset.ayah!.split(':')[0];
  const para = top.dataset.juz!;
  head.append(arabic('', `${info.paras[para]} ${digits(para)}`), arabic('', digits(page)), arabic('', `${info.surahs[surah]} ${digits(surah)}`));
  const frame = make('div', 'mushaf-frame');
  const lines = make('div', 'mushaf-lines');
  frame.append(lines);
  sheet.append(head, frame);

  let text: HTMLElement | null = null; // the lines between two headings
  let line: HTMLElement | null = null;
  let lineNo = '';
  const addLine = (node: HTMLElement) => {
    if (!text) lines.append((text = make('div', 'mushaf-text')));
    text.append(node, ' '); // the space parts the words when lines run on
  };
  for (const { ayah, first, line: no, from, to } of pieces) {
    const key = ayah.dataset.ayah!;
    if (first && startsList(ayah) && listOf(ayah).dataset.surahName) {
      const opening = openingOf(listOf(ayah))!;
      lines.append(opening.querySelector('.surah-banner')!.cloneNode(true));
      text = null;
      const bismillah = opening.querySelector('[data-bismillah]');
      if (bismillah) {
        const heading = make('p', 'mushaf-line is-short is-heading', bismillah.textContent!);
        heading.lang = 'ar';
        addLine(heading);
      }
      lineNo = '';
    }
    if (no !== lineNo) {
      line = make('p', 'mushaf-line');
      line.lang = 'ar';
      addLine(line);
      lineNo = no;
    }
    const words = ayah.querySelector('.ar-text')!.textContent!.replaceAll('\u200D', '').split(' '); // without joiners from tajweed.ts
    const span = make('span', 'mushaf-ayah');
    span.append(make('span', 'ar-text', words.slice(from, to).join(' ')));
    span.dataset.of = key;
    span.dataset.at = String(words.slice(0, from).join(' ').length + (from ? 1 : 0)); // for tajweed.ts
    if (line!.childNodes.length) line!.append(' ');
    line!.append(span);
    if (to === undefined) {
      span.append('\u00a0', make('span', 'ayah-mark', ayah.querySelector('.ayah-mark')!.textContent!));
      const notes = margin(ayah);
      if (notes.length) {
        const beside = line!.querySelector('.beside') ?? make('span', 'beside');
        beside.setAttribute('aria-hidden', 'true');
        beside.append(...notes);
        line!.append(beside);
      }
    }
    // Carry over what happened to the ayah while another page or view was showing.
    for (const state of ['is-playing', 'is-saved']) span.classList.toggle(state, ayah.classList.contains(state));
    parts.set(key, [...(parts.get(key) ?? []), span]);
  }
  return sheet;
}

const inWindow = (n: number, all = false) => all || (n >= start && n < start + PAGES_AT_ONCE);

// Ayahs on screen, in order.
export const shownAyahs = () => ayahs.filter((a) => (isPaged() ? parts.has(a.dataset.ayah!) : !a.hidden));

// Put the current pages on screen (or all of them, for printing).
function render(all = false) {
  parts.clear();
  host!.replaceChildren();
  const shown = sheets.filter((_, n) => inWindow(n, all));
  if (isPaged()) {
    host!.dataset.lines = perPage;
    host!.append(...shown.map(buildSheet));
    fit();
  }
  // The same pages as a list, for the other views.
  for (const ayah of ayahs) ayah.hidden = !inWindow(sheetOf.get(ayah)!, all);
  for (const list of document.querySelectorAll<HTMLElement>('.ayah-list')) {
    const opening = openingOf(list);
    if (opening) opening.hidden = list.querySelector<HTMLElement>('[data-ayah]')!.hidden;
    const passage = list.closest<HTMLElement>('.passage');
    if (passage) passage.hidden = !list.querySelector('[data-ayah]:not([hidden])');
  }
  const pager = document.getElementById('pager')!;
  pager.hidden = all || sheets.length <= PAGES_AT_ONCE;
  const page = (n: number) => sheets[n][0].page;
  const end = Math.min(start + PAGES_AT_ONCE, sheets.length) - 1;
  pager.querySelector('output')!.textContent = `${start === end ? 'Page' : 'Pages'} ${page(start)}${start === end ? '' : `–${page(end)}`} of ${page(sheets.length - 1)}`;
  pager.querySelector<HTMLButtonElement>('[data-turn="-1"]')!.disabled = start === 0;
  pager.querySelector<HTMLButtonElement>('[data-turn="1"]')!.disabled = end === sheets.length - 1;
  document.dispatchEvent(new Event('arabicchange'));
}

// Turn to the pages an ayah begins on, if they are not already showing.
export function showAyah(ayah: HTMLElement) {
  const at = sheetOf.get(ayah);
  if (at === undefined || inWindow(at)) return;
  start = at - (at % PAGES_AT_ONCE);
  render();
}
export const isShown = (ayah: HTMLElement) => !sheetOf.has(ayah) || inWindow(sheetOf.get(ayah)!);

// Print keeps one letter size, closes up the words of a crowded line and centres a short one; do the same.
const LOOSE = -0.06; // word spacing in em, as in global.css
const TIGHT = -0.16;
const OPENING = ['1', '2']; // the two facing pages that begin the Quran
function fit() {
  const lines = [...host!.querySelectorAll<HTMLElement>('.mushaf-line')];
  if (!lines.length) return;
  lines.forEach((l) => (l.style.fontSize = l.style.wordSpacing = ''));
  if (root.classList.contains('resized')) return;
  lines.forEach((l) => {
    l.classList.add('is-measured');
  });
  const sizes = lines.map((l) => [l.getBoundingClientRect().width, parseFloat(getComputedStyle(l).fontSize)]);

  const width = lines[0].parentElement!.clientWidth;
  lines.forEach((l, i) => {
    const [natural, size] = sizes[i];
    const room = width - size * 0.8; // less the padding of a line
    l.classList.remove('is-measured');
    // The opening pages have few words: every line is centred, in the size of the other pages.
    l.classList.toggle('is-short', natural < room * 0.72 || !!l.closest('.is-opening'));
    if (natural <= room) return;
    const gaps = (l.textContent!.match(/ /g) ?? []).length * size;
    const spacing = gaps ? Math.max(LOOSE - (natural - room) / gaps - 0.002, TIGHT) : LOOSE;
    l.style.wordSpacing = `${spacing}em`;
    const left = natural - (LOOSE - spacing) * gaps;
    if (left > room) l.style.fontSize = `${Math.floor((size * room * 100) / left) / 100}px`;
  });
}

// Printed pages apply to the IndoPak text in Arabic view, unless the reader prefers free-flowing lines.
// `keep` is the ayah being read, which stays on screen.
export function updatePages(keep?: HTMLElement | null) {
  const paged = !!host && root.classList.contains('mushaf') && !root.classList.contains('script-madinah') && !root.classList.contains('flow');
  root.classList.toggle('paged', paged); // the script in Base.astro sets it early, on every page
  if (!host || !ayahs.length) return void document.dispatchEvent(new Event('arabicchange'));
  const lines = root.classList.contains('lines-13') ? '13' : '15';
  if (perPage !== lines) plan(lines);
  if (keep && sheetOf.has(keep)) start = sheetOf.get(keep)!;
  start -= start % PAGES_AT_ONCE;
  render();
}

if (host) {
  let width = 0;
  new ResizeObserver(() => {
    if (!isPaged() || host.clientWidth === width) return;
    width = host.clientWidth;
    fit();
  }).observe(host);
  document.fonts.load('20px IndoPak', 'ا').then(() => isPaged() && fit());

  document.querySelectorAll<HTMLElement>('[data-turn]').forEach((button) =>
    button.addEventListener('click', () => {
      start += Number(button.dataset.turn) * PAGES_AT_ONCE;
      render();
      scrollTo({ top: 0, behavior: 'instant' });
      // Reloading or sharing the address opens the same pages.
      const first = shownAyahs().find(isShown);
      if (first) history.replaceState(null, '', `#${first.id}`);
    }),
  );
  addEventListener('beforeprint', () => render(true));
  addEventListener('afterprint', () => render());
}
