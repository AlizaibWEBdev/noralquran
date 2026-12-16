// Full-screen reading: a tap beside the text, the button in the bar or the F key hides every bar.
// While they are hidden, a tap anywhere on the page brings them back.
import { loadPrefs, savePrefs } from './settings';
import { toast } from './toast';

const root = document.documentElement;
const button = document.querySelector<HTMLElement>('[data-full-screen]');

if (button) {
  const isOn = () => root.classList.contains('full-screen');

  // The browser's own bars go too when the reader asks with the button (iPhones do not offer this).
  const set = (on: boolean, browser = false) => {
    root.classList.toggle('full-screen', on);
    if (on && browser) root.requestFullscreen?.().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (on && !loadPrefs().knowsFullScreen) {
      toast('Tap the page to bring the bars back');
      savePrefs({ knowsFullScreen: true });
    }
  };

  button.addEventListener('click', () => set(true, true));
  document.addEventListener('fullscreenchange', () => !document.fullscreenElement && set(false));

  // First in line, so that the tap which brings the bars back does nothing else.
  addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement;
      if (!isOn() || !target.closest('#main') || !getSelection()?.isCollapsed) return;
      if (target.closest('a, button:not([data-more])')) return;
      e.preventDefault();
      e.stopPropagation();
      set(false);
    },
    { capture: true },
  );
  addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (e.defaultPrevented || isOn() || !getSelection()?.isCollapsed) return;
    const beside = target.closest('#mushaf-pages, .ayah-list, .opening') || target.matches('#main, .wrap');
    if (beside && !target.closest('a, button, [data-of], [data-ayah]')) set(true);
  });

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as HTMLElement).closest('input, select, textarea')) return;
    if (e.key === 'f') set(!isOn(), true);
    else if (e.key === 'Escape') set(false);
  });
}
