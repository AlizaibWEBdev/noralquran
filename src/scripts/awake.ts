// Keeps the screen on while someone is reading or listening. Ten minutes without a touch or a scroll
// counts as having put the phone down, unless a recitation is playing.
import { loadPrefs } from './settings';

const IDLE = 10 * 60 * 1000;
const reading = !!document.getElementById('ayah-jump');
const audio = document.querySelector<HTMLAudioElement>('[data-player="audio"]')!;

let lock: WakeLockSentinel | null = null;
let asking = false;
let lastSign = 0; // of the reader
let timer = 0;

const wanted = () => !loadPrefs().allowSleep && document.visibilityState === 'visible' && (!audio.paused || (reading && Date.now() - lastSign < IDLE));

async function update() {
  clearTimeout(timer);
  if (!wanted()) {
    lock?.release().catch(() => {});
    lock = null;
    return;
  }
  timer = window.setTimeout(update, IDLE);
  if ((lock && !lock.released) || asking) return;
  asking = true;
  lock = await navigator.wakeLock.request('screen').catch(() => null); // refused on low battery
  asking = false;
  if (!wanted()) update();
}

if ('wakeLock' in navigator) {
  const sign = () => {
    if (Date.now() - lastSign < 5000) return;
    lastSign = Date.now();
    update();
  };
  for (const type of ['pointerdown', 'scroll', 'keydown']) addEventListener(type, sign, { passive: true });
  for (const type of ['play', 'pause']) audio.addEventListener(type, update);
  document.addEventListener('visibilitychange', update);
  document.addEventListener('sleepchange', update);
}
