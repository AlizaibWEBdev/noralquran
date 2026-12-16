// Keeps every page you open, and the files it needs, for reading without a connection.
// Pages always come fresh from the network when there is one. Recitations are not kept.
const PAGES = 'pages-1';
const FILES = 'files-1';
const MOST_PAGES = 300;
const MOST_FILES = 400;
const FIRST = ['/', '/offline'];
// Match by address alone. Servers that send "Vary: Origin" would otherwise hide kept fonts and scripts.
const BY_ADDRESS = { ignoreVary: true };

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(FIRST)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== PAGES && name !== FILES) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
// Built files have their content in the name, so a kept copy is never out of date.
const isFile = (url) => FONT_HOSTS.includes(url.host) || (url.origin === location.origin && /^\/_astro\/|\.(png|webp|woff2)$/.test(url.pathname));
const isData = (url) => url.origin === location.origin && /^\/(timings|tajweed|madinah|urdu|search)\/.*\.json$/.test(url.pathname);
const isPage = (request, url) => url.origin === location.origin && (request.mode === 'navigate' || /^\/surah\/[^/]+\/ayat-\d+$/.test(url.pathname));

async function keep(name, key, response, most) {
  if (!response.ok && response.type !== 'opaque') return;
  const cache = await caches.open(name);
  await cache.delete(key, BY_ADDRESS); // put it last, so the oldest go first
  await cache.put(key, response);
  const keys = (await cache.keys()).filter((k) => !FIRST.includes(new URL(k.url).pathname));
  await Promise.all(keys.slice(0, Math.max(0, keys.length - most)).map((k) => cache.delete(k, BY_ADDRESS)));
}

const within = (promise, ms) => Promise.race([promise, new Promise((_, no) => setTimeout(no, ms, new Error('slow')))]);

async function page(event, url) {
  const key = url.origin + url.pathname;
  const kept = await caches.match(key, BY_ADDRESS);
  const fresh = fetch(event.request).then((r) => {
    event.waitUntil(keep(PAGES, key, r.clone(), MOST_PAGES));
    return r;
  });
  fresh.catch(() => {});
  try {
    return await (kept ? within(fresh, 4000) : fresh);
  } catch (error) {
    if (kept) return kept;
    if (event.request.mode !== 'navigate') throw error;
    return (await caches.match('/offline', BY_ADDRESS)) ?? Response.error();
  }
}

async function file(event) {
  const kept = await caches.match(event.request, BY_ADDRESS);
  if (kept) return kept;
  const r = await fetch(event.request);
  event.waitUntil(keep(FILES, event.request, r.clone(), MOST_FILES));
  return r;
}

async function data(event) {
  const kept = await caches.match(event.request, BY_ADDRESS);
  const fresh = fetch(event.request).then((r) => {
    event.waitUntil(keep(FILES, event.request, r.clone(), MOST_FILES));
    return r;
  });
  if (!kept) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return kept;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (isPage(request, url)) event.respondWith(page(event, url));
  else if (isFile(url)) event.respondWith(file(event));
  else if (isData(url)) event.respondWith(data(event));
});

// From scripts/app.ts: the page being read and what it loaded, in case that was before this worker started.
self.addEventListener('message', (event) => {
  const { page: path, files = [] } = event.data ?? {};
  const add = async (name, url, most) => {
    if (await caches.match(url, BY_ADDRESS)) return;
    await keep(name, url, await fetch(url, { mode: new URL(url).origin === location.origin ? 'same-origin' : 'cors' }), most);
  };
  const jobs = files.filter((f) => isFile(new URL(f)) || isData(new URL(f))).map((f) => add(FILES, f, MOST_FILES));
  if (path) jobs.push(add(PAGES, location.origin + path, MOST_PAGES));
  event.waitUntil(Promise.allSettled(jobs));
});
