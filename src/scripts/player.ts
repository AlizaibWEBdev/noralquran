// Recitation. A surah plays as one recording, so there is no gap between ayahs; the
// times each ayah starts at (/timings/n.json) move the highlight and let us jump.
// Every element with [data-ayah="s:a"] on the page forms the playlist, in DOM order.
// [data-play="s:a"] starts from (or pauses) that ayah; [data-play-all] starts from the
// first, [data-play-here] from the one on screen.
import { RECITERS } from '../lib/options';
import { isShown, partsOf, showAyah } from './pages';
import { loadPrefs, savePrefs } from './settings';
import { toast } from './toast';

const AUDIO_BASE = 'https://cdn.mp3quran.net/audio';
const SPEEDS = [1, 1.25, 1.5, 0.75];

const box = document.getElementById('player')!;
const el = <T extends HTMLElement>(name: string) => box.querySelector<T>(`[data-player="${name}"]`)!;
const audio = el<HTMLAudioElement>('audio');
const toggleBtn = el('toggle');
const seek = el<HTMLInputElement>('seek');
const speedBtn = el('speed');
const repeatBtn = el('repeat');

let list: HTMLElement[] = [];
let playlist = ''; // set while playing a surah or para from a list, whose ayahs are not on the page
let index = -1;
let repeat = false;
let speed = loadPrefs().speed ?? 1;
let lastScroll = 0;

const keyOf = (node: HTMLElement) => node.dataset.ayah!;
const surahOf = (node: HTMLElement) => Number(keyOf(node).split(':')[0]);
const ayahOf = (node: HTMLElement) => Number(keyOf(node).split(':')[1]);
const reciter = () => (Number(loadPrefs().reciter) || 1) - 1;
const fileOf = (surah: number) => `${AUDIO_BASE}/${RECITERS[reciter()].folder}/r1/${String(surah).padStart(3, '0')}.mp3`;

// Seconds each ayah starts at, per reciter. Ayah 1 starts at 0, so the Bismillah is heard.
const timings = new Map<number, Promise<number[][]>>();
let starts: number[] | null = null; // of the recording now loaded, once known
function loadTimings(surah: number) {
  if (!timings.has(surah)) {
    const job = fetch(`/timings/${surah}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    job.catch(() => timings.delete(surah));
    timings.set(surah, job);
  }
  return timings.get(surah)!;
}
const startOf = (node: HTMLElement) => starts![ayahOf(node) - 1];
const endOf = (node: HTMLElement) => starts![ayahOf(node)] ?? Infinity;
const reciterName = () => RECITERS[reciter()].name;

// Do not pull the page back while the reader is scrolling around on their own.
for (const type of ['wheel', 'touchmove']) addEventListener(type, () => (lastScroll = Date.now()), { passive: true });

const setIcon = (btn: Element, name: string) => btn.querySelector('use')!.setAttribute('href', `#i-${name}`);

function paint() {
  const playing = !audio.paused;
  setIcon(toggleBtn, playing ? 'pause' : 'play');
  toggleBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  const active = playing && list[index] ? keyOf(list[index]) : '';
  document.querySelectorAll<HTMLElement>('[data-play]').forEach((b) => {
    const on = b.dataset.play === active;
    setIcon(b, on ? 'pause' : 'play');
    b.querySelector('span')!.textContent = on ? 'Pause' : 'Play';
  });
  document.querySelectorAll<HTMLElement>('[data-playlist]').forEach((b) => setIcon(b, playing && b.dataset.playlist === playlist ? 'pause' : 'play'));
}

const clearMark = () => document.querySelectorAll('.is-playing').forEach((n) => n.classList.remove('is-playing'));

function mark() {
  clearMark();
  const shown = partsOf(list[index]);
  shown.forEach((n) => n.classList.add('is-playing'));
  list[index].classList.add('is-playing'); // stays marked if the view changes
  const node = shown[0];
  const r = node.getBoundingClientRect();
  const visible = !isShown(list[index]) || r.top >= 70 && r.bottom <= innerHeight - 130;
  if (!visible && node.isConnected && Date.now() - lastScroll > 4000) node.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center' });
}

// Show ayah i as the one being recited.
function show(i: number) {
  // Turn the page with the recitation, unless the reader has gone to read elsewhere.
  const together = !list[index] || isShown(list[index]);
  index = i;
  const node = list[i];
  if (together) showAyah(node);
  const title = node.dataset.label!;
  el('title').textContent = title;
  el('sub').textContent = `${i + 1} of ${list.length}`;
  box.hidden = false;
  document.body.classList.add('has-player');
  mark();
  paint();
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: reciterName(), album: 'Nur al-Quran' });
  }
}

const seekTo = (t: number) => {
  const go = () => (audio.currentTime = t);
  if (audio.readyState) go();
  else audio.addEventListener('loadedmetadata', go, { once: true });
};

let request = 0;
let boundary = 0; // timer for the end of the ayah, when the recording must not run on

async function playAt(i: number) {
  if (i < 0 || i >= list.length) return;
  const mine = ++request;
  clearTimeout(boundary);
  const node = list[i];
  const surah = surahOf(node);
  const src = fileOf(surah);
  if (audio.src !== src) {
    starts = null;
    audio.src = src;
  }
  audio.playbackRate = audio.defaultPlaybackRate = speed;
  // Phones only allow sound that starts with the tap, so start now, silently, and jump once the times are in.
  if (!starts) audio.muted = true;
  audio.play().catch(() => {});
  show(i);
  try {
    const all = await loadTimings(surah);
    if (mine !== request) return;
    starts = all[reciter()];
    seekTo(startOf(node));
    setRange();
    audio.muted = false;
  } catch {
    if (mine === request) fail();
  }
}

// The bar covers the part of this recording that is in the playlist.
function setRange() {
  const surah = surahOf(list[index]);
  const part = list.filter((n) => surahOf(n) === surah);
  const end = endOf(part[part.length - 1]);
  seek.min = String(startOf(part[0]));
  seek.max = String(Number.isFinite(end) ? end : audio.duration || 0);
}

// Does the recording simply run on into the next ayah of the playlist?
const runsOn = () => {
  const next = list[index + 1];
  return !repeat && !!next && surahOf(next) === surahOf(list[index]) && ayahOf(next) === ayahOf(list[index]) + 1;
};

function finishAyah() {
  if (repeat) playAt(index);
  else if (index < list.length - 1) playAt(index + 1);
  else {
    audio.pause();
    if (starts) seekTo(startOf(list[index])); // so that Play says the last ayah again
  }
}

function follow() {
  if (!starts || audio.seeking || !list[index]) return;
  const t = audio.currentTime;
  seek.value = String(t);
  clearTimeout(boundary);
  if (audio.paused) return;
  if (runsOn()) {
    let i = index;
    while (i < list.length - 1 && surahOf(list[i + 1]) === surahOf(list[index]) && t >= startOf(list[i + 1])) i++;
    if (i !== index) show(i);
  } else {
    const left = (endOf(list[index]) - t) / audio.playbackRate;
    if (left <= 0) finishAyah();
    else if (left < 0.6) boundary = window.setTimeout(() => !audio.paused && finishAyah(), left * 1000);
  }
  warmNext(t);
}

// Have the next surah's recording ready before this one ends.
let warm: HTMLAudioElement | null = null;
function warmNext(t: number) {
  if (!(Number(seek.max) - t < 20)) return;
  const surah = surahOf(list[index]);
  const next = list.slice(index + 1).find((n) => surahOf(n) !== surah);
  if (!next || warm?.src === fileOf(surahOf(next))) return;
  warm = new Audio();
  warm.preload = 'auto';
  warm.src = fileOf(surahOf(next));
  loadTimings(surahOf(next)).catch(() => {});
}

function fail() {
  if (box.hidden) return;
  audio.pause();
  audio.muted = false;
  paint();
  toast('This recitation could not load. Check your connection.');
}

function start(key?: string) {
  lastScroll = 0;
  playlist = '';
  list = [...document.querySelectorAll<HTMLElement>('[data-ayah]')];
  index = -1;
  playAt(Math.max(key ? list.findIndex((n) => keyOf(n) === key) : 0, 0));
}

function startList(json: string) {
  if (json === playlist && !box.hidden) return toggle();
  playlist = json;
  list = (JSON.parse(json) as [number, string, number, number][]).flatMap(([s, name, from, to]) =>
    Array.from({ length: to - from + 1 }, (_, i) => {
      const node = document.createElement('i');
      node.dataset.ayah = `${s}:${from + i}`;
      node.dataset.label = `Surah ${name} · Ayah ${from + i}`;
      return node;
    }),
  );
  playAt(0);
}

const toggle = () => {
  if (!audio.hasAttribute('src')) playAt(index); // the reciter was changed while paused
  else if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
};

// Play a verse, or pause/resume it if it is already the current one.
function playKey(key: string) {
  if (!box.hidden && list[index] && keyOf(list[index]) === key) toggle();
  else start(key);
}

document.addEventListener('click', (e) => {
  const target = (e.target as HTMLElement).closest<HTMLElement>('[data-play],[data-play-all],[data-play-here],[data-playlist]');
  if (!target) return;
  const key = 'playHere' in target.dataset ? document.documentElement.dataset.current : undefined;
  if (target.dataset.playlist) startList(target.dataset.playlist);
  else if (target.dataset.play) playKey(target.dataset.play);
  else start(key);
});

audio.addEventListener('ended', finishAyah);
audio.addEventListener('play', paint);
audio.addEventListener('pause', paint);
document.addEventListener('ayahsheet', paint);
audio.addEventListener('error', fail);
audio.addEventListener('loadedmetadata', () => starts && setRange());
audio.addEventListener('timeupdate', follow);
// Dragging the bar moves through the surah; the ayah under it becomes the current one.
seek.addEventListener('input', () => {
  if (!starts) return;
  const t = Number(seek.value);
  const surah = surahOf(list[index]);
  let at = index;
  list.forEach((n, i) => surahOf(n) === surah && t >= startOf(n) && (at = i));
  clearTimeout(boundary);
  audio.currentTime = t;
  if (at !== index) show(at);
});

toggleBtn.addEventListener('click', toggle);
el('prev').addEventListener('click', () => playAt(index - 1));
el('next').addEventListener('click', () => playAt(index + 1));
el('close').addEventListener('click', () => {
  request++;
  clearTimeout(boundary);
  audio.pause();
  audio.muted = false;
  starts = null; // a jump that was still loading is dropped, so load afresh next time
  box.hidden = true;
  document.body.classList.remove('has-player');
  clearMark();
});

const volume = el<HTMLInputElement>('volume');
const muteBtn = el('mute');
function setVolume(v: number) {
  audio.volume = v;
  volume.value = String(v);
  setIcon(muteBtn, v ? 'volume' : 'mute');
  muteBtn.setAttribute('aria-label', v ? 'Mute' : 'Unmute');
}
let loud = loadPrefs().volume || 1; // what Unmute goes back to
setVolume(loud);
volume.addEventListener('input', () => setVolume(Number(volume.value)));
volume.addEventListener('change', () => {
  if (!audio.volume) return;
  loud = audio.volume;
  savePrefs({ volume: loud });
});
muteBtn.addEventListener('click', () => setVolume(audio.volume ? 0 : loud));

const paintSpeed = () => {
  speedBtn.textContent = `${speed}×`;
  speedBtn.setAttribute('aria-label', `Playback speed ${speed}`);
};
speedBtn.addEventListener('click', () => {
  speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
  audio.playbackRate = audio.defaultPlaybackRate = speed;
  savePrefs({ speed });
  paintSpeed();
});
paintSpeed();

repeatBtn.addEventListener('click', () => {
  repeat = !repeat;
  repeatBtn.setAttribute('aria-pressed', String(repeat));
  toast(repeat ? 'Repeating this ayah' : 'Repeat off');
});

// Switching reciter mid-recitation restarts the current ayah in the new voice.
document.addEventListener('reciterchange', () => {
  if (!audio.paused) return void playAt(index);
  audio.removeAttribute('src');
  starts = null;
});

if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', toggle);
  navigator.mediaSession.setActionHandler('pause', toggle);
  navigator.mediaSession.setActionHandler('previoustrack', () => playAt(index - 1));
  navigator.mediaSession.setActionHandler('nexttrack', () => playAt(index + 1));
}
