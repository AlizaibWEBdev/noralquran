// Installing the site as an app, and telling public/sw.js which files to keep for reading offline.
import { toast } from './toast';

interface InstallEvent extends Event { prompt(): Promise<void> }

const buttons = [...document.querySelectorAll<HTMLElement>('[data-install]')];
const show = (on: boolean) => buttons.forEach((b) => (b.hidden = !on));
let offer: InstallEvent | null = null;

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // ask when the reader wants it, not on arrival
  offer = e as InstallEvent;
  show(true);
});
addEventListener('appinstalled', () => show(false));

// iPhones and iPads install from the share menu only.
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (ios && !matchMedia('(display-mode: standalone)').matches) show(true);

buttons.forEach((b) =>
  b.addEventListener('click', async () => {
    if (!offer) return toast('Tap Share, then “Add to Home Screen”');
    await offer.prompt();
    offer = null;
    show(false);
  }),
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', async () => {
    await navigator.serviceWorker.register('/sw.js').catch(() => {});
    const { active } = await navigator.serviceWorker.ready;
    // This page may have loaded before the worker could see it.
    const files = performance.getEntriesByType('resource').map((r) => r.name);
    active?.postMessage({ page: location.pathname, files });
  });
}
