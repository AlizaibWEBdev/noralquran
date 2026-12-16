// Reader preferences. The inline script in Base.astro applies the same keys before first paint.
import { firstPart, isPaged, updatePages } from './pages';
import { applyScript } from './script-style';
import './tajweed';
import { applyUrdu } from './urdu';
import { toast } from './toast';

const root = document.documentElement;

type Flag = 'showTranslit' | 'hideTranslation' | 'tajweed' | 'allowSleep' | 'knowsFullScreen' | 'knowsGlass';
type Size = 'size' | 'textSize';
export type Prefs = { size?: number; pageSize?: number; textSize?: number; font?: string; layout?: string; reciter?: string; speed?: number; volume?: number; urdu?: string; tafsir?: string } & { [K in Flag]?: boolean };

export const loadPrefs = (): Prefs => {
  try {
    return JSON.parse(localStorage.getItem('nur_prefs') || '{}');
  } catch {
    return {};
  }
};
export const savePrefs = (patch: Prefs) => {
  try {
    localStorage.setItem('nur_prefs', JSON.stringify({ ...loadPrefs(), ...patch }));
  } catch {}
};

// ---- Dialogs: [data-open="id"] opens; [data-close] or a click on the backdrop closes ----
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const opener = t.closest<HTMLElement>('[data-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.open!) as HTMLDialogElement;
    dialog.showModal();
    if (opener.dataset.at) document.getElementById(opener.dataset.at)!.scrollIntoView({ block: 'center', behavior: 'instant' });
    dialog.dispatchEvent(new Event('opened'));
  } else if (t.closest('[data-close]')) {
    t.closest('dialog')!.close();
  } else if (t instanceof HTMLDialogElement) {
    const r = t.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
  }
});

// ---- Apply ----
const FLAG_CLASS: Partial<Record<Flag, string>> = { showTranslit: 'show-translit', hideTranslation: 'hide-translation', tajweed: 'tajweed' };
// How the Arabic view is laid out: '' = 15-line pages, or one of these.
const LAYOUT_CLASS: Record<string, string> = { '13': 'lines-13', plain: 'flow' };
const SIZE_VAR: Record<Size, string> = { size: '--arabic-size', textSize: '--text-size' };
const osDark = matchMedia('(prefers-color-scheme: dark)');

const savedTheme = () => {
  try {
    return localStorage.getItem('theme') || 'auto';
  } catch {
    return 'auto';
  }
};

function applyTheme(choice: string) {
  const theme = choice === 'auto' ? (osDark.matches ? 'dark' : 'light') : choice;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('theme-sepia', theme === 'sepia');
  document.querySelector('meta[name="theme-color"]')!.setAttribute('content', getComputedStyle(root).getPropertyValue('--bar').trim());
}

// Changing text size or view reflows the whole page; keep the ayah being read in place.
function keepPlace(change: () => void) {
  const key = root.dataset.current;
  const node = key ? document.querySelector<HTMLElement>(`[data-ayah="${key}"]`) : null;
  const before = node ? firstPart(node).getBoundingClientRect().top : 0;
  change();
  updatePages(node);
  if (node && window.scrollY > 0) {
    window.scrollBy({ top: firstPart(node).getBoundingClientRect().top - before, behavior: 'instant' });
  }
}

const flagInputs = [...document.querySelectorAll<HTMLInputElement>('[data-flag]')];
const ranges = [...document.querySelectorAll<HTMLInputElement>('[data-range]')];
const reciters = [...document.querySelectorAll<HTMLSelectElement>('[data-reciter]')];
const views = [...document.querySelectorAll<HTMLElement>('[data-view]')];

function setFlag(flag: Flag, on: boolean) {
  const cls = FLAG_CLASS[flag];
  if (cls) keepPlace(() => root.classList.toggle(cls, on));
  savePrefs({ [flag]: on });
  if (flag === 'allowSleep') document.dispatchEvent(new Event('sleepchange'));
  sync();
}

function setLayout(layout: string) {
  keepPlace(() => {
    root.classList.remove('resized');
    Object.entries(LAYOUT_CLASS).forEach(([key, cls]) => root.classList.toggle(cls, key === layout));
  });
  savePrefs({ layout, pageSize: undefined });
  sync();
}

// Paint every control from the current state.
function sync() {
  const p = loadPrefs();
  const radio = (name: string, value: string) => {
    for (const el of document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)) el.checked = el.value === value;
  };
  radio('theme', savedTheme());
  radio('font', p.font ?? '');
  // Nothing is picked at a size of the reader's own, so tapping 15 or 13 lines goes back to print.
  radio('layout', p.pageSize ? 'own' : p.layout === 'flow' ? '' : p.layout ?? '');
  radio('urdu', p.urdu ?? '');
  for (const input of flagInputs) {
    const on = !!p[input.dataset.flag as Flag];
    input.checked = 'invert' in input.dataset ? !on : on;
  }
  for (const input of ranges) {
    const key = input.dataset.range as Size;
    const line = key === 'size' && isPaged() && document.querySelector('.mushaf-line');
    const rem = line ? parseFloat(getComputedStyle(line).fontSize) / 16 : parseFloat(getComputedStyle(root).getPropertyValue(SIZE_VAR[key]));
    input.value = String(rem);
    document.querySelector(`[data-out="${key}"]`)!.textContent = String(Math.round(rem * 16));
  }
  for (const v of views) {
    const on = (v.dataset.view === 'arabic') === root.classList.contains('mushaf') && v.dataset.view !== 'other';
    if (v.dataset.view === 'arabic') v.setAttribute('aria-pressed', String(on));
    else if (on) v.setAttribute('aria-current', 'page');
    else v.removeAttribute('aria-current');
  }
  for (const select of reciters) select.value = p.reciter ?? '1';
}

// ---- Controls ----
document.querySelectorAll<HTMLInputElement>('input[name="theme"]').forEach((input) =>
  input.addEventListener('change', () => {
    try {
      if (input.value === 'auto') localStorage.removeItem('theme');
      else localStorage.setItem('theme', input.value);
    } catch {}
    applyTheme(input.value);
  }),
);
osDark.addEventListener('change', () => applyTheme(savedTheme()));

async function applyFont(font: string) {
  if (!(await applyScript(font, keepPlace))) toast('The Madinah text could not load. Showing IndoPak.');
}
if (loadPrefs().font) applyFont(loadPrefs().font!);
document.querySelectorAll<HTMLInputElement>('input[name="font"]').forEach((input) =>
  input.addEventListener('change', () => {
    applyFont(input.value);
    savePrefs({ font: input.value });
  }),
);

document.querySelectorAll<HTMLInputElement>('input[name="layout"]').forEach((input) => input.addEventListener('change', () => setLayout(input.value)));

for (const input of flagInputs) {
  input.addEventListener('change', () => setFlag(input.dataset.flag as Flag, 'invert' in input.dataset ? !input.checked : input.checked));
}
for (const v of views) {
  v.addEventListener('click', (e) => {
    const arabic = v.dataset.view === 'arabic';
    // Base.astro reads this: the one page that opens in translation, so a reload or a link to it keeps the choice.
    try {
      if (arabic) sessionStorage.removeItem('nur_translation');
      else sessionStorage.setItem('nur_translation', new URL((v as HTMLAnchorElement).href).pathname);
    } catch {}
    if (v.dataset.view === 'other') return; // the link opens that translation
    e.preventDefault();
    keepPlace(() => root.classList.toggle('mushaf', arabic));
    sync();
  });
}

for (const input of ranges) {
  input.addEventListener('input', () => {
    const key = input.dataset.range as Size;
    // Printed pages fit their lines to the screen; at another size the lines run on inside the same frame.
    if (key === 'size' && isPaged()) {
      keepPlace(() => {
        root.classList.add('resized');
        root.style.setProperty('--page-size', `${input.value}rem`);
      });
      savePrefs({ pageSize: Number(input.value) });
      return sync();
    }
    keepPlace(() => root.style.setProperty(SIZE_VAR[key], `${input.value}rem`));
    savePrefs({ [key]: Number(input.value) });
    sync();
  });
}

for (const select of reciters) {
  select.addEventListener('change', () => {
    savePrefs({ reciter: select.value });
    sync();
    document.dispatchEvent(new Event('reciterchange'));
  });
}

async function setUrdu(id: string) {
  if (!(await applyUrdu(id, keepPlace))) toast('That translation could not load. Showing Kanzul Iman.');
}
if (loadPrefs().urdu) setUrdu(loadPrefs().urdu!);
document.querySelectorAll<HTMLInputElement>('input[name="urdu"]').forEach((input) =>
  input.addEventListener('change', () => {
    savePrefs({ urdu: input.value });
    setUrdu(input.value);
  }),
);

document.getElementById('settings-reset')!.addEventListener('click', () => {
  try {
    localStorage.removeItem('nur_prefs');
    localStorage.removeItem('theme');
  } catch {}
  keepPlace(() => {
    root.classList.remove('resized', ...Object.values(FLAG_CLASS), ...Object.values(LAYOUT_CLASS));
    Object.values(SIZE_VAR).forEach((v) => root.style.removeProperty(v));
    root.classList.toggle('mushaf', 'arabicFirst' in root.dataset);
  });
  applyFont('');
  setUrdu('');
  applyTheme('auto');
  sync();
  document.dispatchEvent(new Event('reciterchange'));
});

applyTheme(savedTheme());
sync();
// Open a long surah at the pages of the ayah in the address.
updatePages(location.hash ? document.getElementById(location.hash.slice(1)) : null);
