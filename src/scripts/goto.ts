// "Go to" dialog: find a surah by name or number, a para, a verse ("2:255", "yaseen 12"), or words from any verse.
import { searchText, type Found, type Hit } from './search';

interface SurahItem { n: number; slug: string; name: string; ar: string; meaning: string; count: number; alt: string }
interface ParaItem { n: number; name: string; ar: string }
interface Row { href: string; badge: string; title: string; sub: string; ar: string }

const dialog = document.getElementById('goto') as HTMLDialogElement;
const input = document.getElementById('goto-input') as HTMLInputElement;
const list = document.getElementById('goto-list')!;
let data: { surahs: SurahItem[]; paras: ParaItem[] } | null = null;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const surahRow = (s: SurahItem): Row => ({ href: `/surah/${s.slug}`, badge: String(s.n), title: `Surah ${s.name}`, sub: [s.meaning, `${s.count} ayat`].filter(Boolean).join(' · '), ar: s.ar });
const paraRow = (p: ParaItem): Row => ({ href: `/para/${p.n}`, badge: String(p.n), title: `Para ${p.n}`, sub: p.name, ar: p.ar });
const ayahRow = (s: SurahItem, a: number): Row => ({ href: `/surah/${s.slug}#ayah-${a}`, badge: String(a), title: `Surah ${s.name}, ayah ${a}`, sub: `Open at ${s.n}:${a}`, ar: s.ar });

function matchSurahs(q: string) {
  const key = norm(q).replace(/^surah?(?=.)/, '');
  const arabic = q.trim();
  return data!.surahs
    .map((s) => {
      const names = [s.name, ...s.alt.split(' ')].map(norm);
      let score = 9;
      if (key) {
        if (names.includes(key)) score = 0;
        else if (names.some((n) => n.startsWith(key))) score = 1;
        else if (names.some((n) => n.includes(key))) score = 2;
        else if (norm(s.meaning).includes(key)) score = 3;
      } else if (bareArabic(s.ar).includes(bareArabic(arabic))) score = 0;
      return { s, score };
    })
    .filter((x) => x.score < 9)
    .sort((a, b) => a.score - b.score || a.s.n - b.s.n)
    .map((x) => x.s);
}

// Typed Arabic has no vowel marks and uses a plain alef.
const bareArabic = (s: string) => s.replace(/[^\u0621-\u064A\u0671]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627');

function search(raw: string): Row[] {
  const { surahs, paras } = data!;
  const q = raw.trim().toLowerCase();
  if (!q || /^sura?h?$/.test(q)) return surahs.map(surahRow);

  const para = /^(?:para|paara|juz|sipara)\s*(\d*)$/.exec(q);
  if (para) return paras.filter((p) => !para[1] || String(p.n).startsWith(para[1])).map(paraRow);

  const ref = /^(\d+)\s*[:.\s]\s*(\d+)$/.exec(q);
  if (ref) {
    const s = surahs[Number(ref[1]) - 1];
    const a = Number(ref[2]);
    return s && a >= 1 && a <= s.count ? [ayahRow(s, a)] : [];
  }
  if (/^\d+$/.test(q)) {
    const n = Number(q);
    return [
      ...surahs.filter((s) => s.n === n).map(surahRow),
      ...paras.filter((p) => p.n === n).map(paraRow),
      ...surahs.filter((s) => s.n !== n && String(s.n).startsWith(q)).map(surahRow),
    ];
  }

  const named = /^(.+?)[\s:]+(?:ay[a-z]*\s*)?(\d+)$/.exec(q);
  if (named) {
    const a = Number(named[2]);
    return matchSurahs(named[1]).filter((s) => a >= 1 && a <= s.count).map((s) => ayahRow(s, a));
  }
  const key = norm(q);
  return [...matchSurahs(q).map(surahRow), ...paras.filter((p) => key && norm(p.name).includes(key)).map(paraRow)];
}

function el(tag: string, cls: string, text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
const message = (text: string) => list.replaceChildren(el('p', 'p-6 text-center text-muted', text));

const heading = (text: string) => el('h3', 'px-3 pt-4 pb-1 text-sm font-semibold text-muted', text);
const rowNodes = (rows: Row[]) =>
    rows.map((r) => {
      const a = el('a', 'flex min-h-14 items-center gap-4 rounded-lg px-3 py-2 hover:bg-soft focus:bg-soft') as HTMLAnchorElement;
      a.href = r.href;
      const mid = el('span', 'min-w-0 flex-1');
      mid.append(el('span', 'block font-semibold', r.title), el('span', 'block truncate text-sm text-muted', r.sub));
      const ar = el('span', 'arabic-name text-2xl', r.ar);
      ar.lang = 'ar';
      a.append(el('span', 'w-8 shrink-0 text-center font-semibold text-muted', r.badge), mid, ar);
      return a;
    });

function hitNode(h: Hit) {
  const s = data!.surahs[h.s - 1];
  const rtl = h.lang === 'arabic' || h.lang === 'urdu';
  const a = el('a', 'block rounded-lg px-3 py-3 hover:bg-soft focus:bg-soft') as HTMLAnchorElement;
  a.href = `/surah/${s.slug}${h.lang === 'urdu' || h.lang === 'bangla' || h.lang === 'hindi' ? `/${h.lang}` : ''}#ayah-${h.a}`;
  a.append(el('span', 'block text-sm font-semibold text-muted', `Surah ${s.name} ${h.s}:${h.a}`));
  const text = el('span', `mt-1 line-clamp-3 ${h.lang === 'arabic' ? 'arabic search-arabic' : `translation ${h.lang}`}`);
  text.dir = rtl ? 'rtl' : 'ltr';
  text.lang = { arabic: 'ar', english: 'en', urdu: 'ur', bangla: 'bn', hindi: 'hi' }[h.lang];
  // Start long ayahs near the match so it is in view.
  const start = h.from > 12 ? h.from - 6 : 0;
  const found = el('mark', '', h.words.slice(h.from, h.to + 1).join(' '));
  text.append(...(h.to < h.from ? [h.words.join(' ')] : [(start ? '… ' : '') + h.words.slice(start, h.from).join(' ') + ' ', found, ' ' + h.words.slice(h.to + 1).join(' ')]));
  a.append(text);
  return a;
}

const FIRST = 30;
function hitGroup(title: string, hits: Hit[]) {
  if (!hits.length) return [];
  const nodes: HTMLElement[] = [heading(`${title} · ${hits.length} ${hits.length === 1 ? 'ayah' : 'ayahs'}`), ...hits.slice(0, FIRST).map(hitNode)];
  if (hits.length > FIRST) {
    const more = el('button', 'btn mt-2 w-full', `Show all ${hits.length}`);
    more.addEventListener('click', () => more.replaceWith(...hits.slice(FIRST).map(hitNode)));
    nodes.push(more);
  }
  return nodes;
}

const NOTHING = 'Nothing found. Try a surah name, an ayah such as 2:255, or words from an ayah.';
const isWords = (q: string) => !/\d/.test(q) && !/^(sura?h?|para|paara|juz|sipara)$/i.test(q) && q.replace(/[^\p{L}]/gu, '').length >= 3;
let timer = 0;

function render() {
  clearTimeout(timer);
  if (!data) return;
  const q = input.value.trim();
  const words = isWords(q);
  const rows = search(q);
  list.scrollTop = 0;
  if (!rows.length && !words) return message(NOTHING);
  // Names appear at once; ayahs follow when typing pauses.
  const names = rowNodes(words ? rows.slice(0, 4) : rows);
  const status = el('p', 'p-6 text-center text-muted', 'Searching ayahs…');
  list.replaceChildren(...names, ...(words ? [status] : []));
  if (!words) return;
  timer = window.setTimeout(async () => {
    let found: Found;
    try {
      found = await searchText(q);
    } catch {
      status.textContent = 'The ayahs could not load. Check your connection and try again.';
      return;
    }
    if (input.value.trim() !== q) return; // typing went on
    const groups = [...hitGroup('Exact phrase', found.exact), ...hitGroup('All of these words', found.other)];
    if (groups.length) list.replaceChildren(...names, ...groups);
    else if (names.length) status.remove();
    else status.textContent = NOTHING;
  }, 250);
}

dialog.addEventListener('opened', async () => {
  input.value = '';
  input.focus();
  if (!data) {
    message('Loading…');
    try {
      const res = await fetch('/nav.json');
      if (!res.ok) throw new Error(String(res.status));
      data = await res.json();
    } catch {
      return message('The surah list could not load. Check your connection and open this again.');
    }
  }
  render();
});
input.addEventListener('input', render);
// Same-page links (#ayah-n) do not reload, so close the dialog ourselves.
list.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) dialog.close();
});
dialog.addEventListener('keydown', (e) => {
  const links = [...list.querySelectorAll<HTMLElement>('a, button')];
  if (e.key === 'Enter' && e.target === input) {
    e.preventDefault();
    links[0]?.click();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const i = links.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1);
    if (i < 0) input.focus();
    else links[Math.min(i, links.length - 1)]?.focus();
  }
});

document.addEventListener('keydown', (e) => {
  const typing = (e.target as HTMLElement).closest('input, textarea, select, dialog');
  if (!typing && (e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey)))) {
    e.preventDefault();
    document.querySelector<HTMLElement>('[data-open="goto"]')!.click();
  }
});
