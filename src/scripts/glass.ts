// Reading glass for phones: hold a finger on the Arabic page and a round glass enlarges the words under it.
// It follows the finger and goes when the finger lifts. global.css turns off text selection there, so the
// browser's own copy menu stays away.
import { loadPrefs, savePrefs } from './settings';
import { toast } from './toast';

const HOLD = 320; // ms
const SLIP = 10; // px a finger may move and still count as holding
const LETTERS = 40; // px, the letter size to aim for in the glass

const root = document.documentElement;
const glass = document.createElement('div');
glass.id = 'glass';
glass.hidden = true;
glass.inert = true;
glass.setAttribute('aria-hidden', 'true');
const page = document.createElement('div');
glass.append(page);

let host: HTMLElement | null = null;
let timer = 0;
let from = { x: 0, y: 0 };
let box = { left: 0, top: 0 };
let scale = 2;
let closedAt = 0;

const isOn = () => !glass.hidden;

// Copy what is on screen. The page cannot scroll while the glass is up, so nothing else is needed.
function fill() {
  const rect = host!.getBoundingClientRect();
  box = { left: rect.left, top: rect.top };
  page.style.width = `${rect.width}px`;
  const copies =
    host!.id === 'mushaf-pages'
      ? [...host!.children].flatMap((child) => {
          const r = child.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return [];
          const copy = child.cloneNode(true) as HTMLElement;
          copy.style.cssText = `position:absolute;left:0;top:${r.top - rect.top}px;width:${r.width}px;margin:0`;
          return [copy];
        })
      : [host!.cloneNode(true) as HTMLElement];
  for (const copy of copies) {
    copy.style.margin = '0';
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  }
  page.replaceChildren(...copies);
  const text = host!.querySelector('.mushaf-line:not(.is-heading), .arabic');
  const size = text ? parseFloat(getComputedStyle(text).fontSize) : 20;
  scale = Math.min(2.2, Math.max(1.5, LETTERS / size));
}

function move(x: number, y: number) {
  const r = glass.clientWidth / 2;
  const across = glass.offsetWidth;
  // Above the finger, so that the hand does not cover the words.
  const left = Math.min(innerWidth - across * 0.8, Math.max(-across * 0.2, x - across / 2));
  const top = Math.max(8, y - across - 28);
  glass.style.transform = `translate(${left}px, ${top}px)`;
  page.style.transform = `translate(${r - (x - box.left) * scale}px, ${r - (y - box.top) * scale}px) scale(${scale})`;
}

function open() {
  if (!host?.isConnected) return;
  fill();
  glass.hidden = false;
  move(from.x, from.y);
  navigator.vibrate?.(12);
  if (!loadPrefs().knowsGlass) savePrefs({ knowsGlass: true });
}
function close() {
  clearTimeout(timer);
  if (isOn()) closedAt = Date.now();
  glass.hidden = true;
  page.replaceChildren();
}

if (document.getElementById('mushaf-pages') && matchMedia('(pointer: coarse)').matches) {
  document.body.append(glass);

  document.addEventListener(
    'touchstart',
    (e) => {
      close();
      const target = e.target as HTMLElement;
      host = root.classList.contains('mushaf') ? target.closest<HTMLElement>('#mushaf-pages, .ayah-list') : null;
      if (!host || e.touches.length > 1) return;
      from = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      timer = window.setTimeout(open, HOLD);
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (isOn()) {
        if (e.cancelable) e.preventDefault(); // the glass moves, the page does not
        move(x, y);
      } else if (Math.hypot(x - from.x, y - from.y) > SLIP) clearTimeout(timer);
    },
    { passive: false },
  );
  document.addEventListener('touchend', (e) => {
    if (isOn() && e.cancelable) e.preventDefault();
    close();
  }, { passive: false });
  document.addEventListener('touchcancel', close);
  addEventListener('contextmenu', (e) => {
    if (root.classList.contains('mushaf') && (e.target as HTMLElement).closest('#mushaf-pages, .ayah-list')) e.preventDefault();
  });
  // Lifting the finger is not a tap: it must not open the ayah or hide the bars.
  addEventListener(
    'click',
    (e) => {
      if (Date.now() - closedAt > 400) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true },
  );

  if (!loadPrefs().knowsGlass && root.classList.contains('mushaf'))
    setTimeout(() => {
      if (loadPrefs().knowsGlass || document.querySelector('dialog[open]')) return;
      toast('Hold your finger on the text to enlarge it');
      savePrefs({ knowsGlass: true });
    }, 2500);
}
