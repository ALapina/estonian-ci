// Service worker (DESIGN.md 9.3), a template: integrations/service-worker.mjs fills in the placeholders
// and writes dist/sw.js at build time.
//
// - The app shell (library, progress, settings, about, voices, series pages, CSS, JS, icons) is cached on install.
// - Pages are network-first: a page read once opens offline from the cache.
// - Texts saved for offline (page, audio, timings) live in the cache "estonian-ci-offline", which the
//   page fills (src/components/OfflineToggle.tsx) and this worker never clears.
// - Audio is served from the offline cache with byte ranges, which Safari needs; otherwise from the network.
//
// The origin alapina.github.io is shared with other projects, so every cache name starts with "estonian-ci-"
// and the worker deletes only its own old caches.

const VERSION = '__VERSION__';
const BASE = '__BASE__';
const PRECACHE = __PRECACHE__;
const SHELL = `estonian-ci-shell-${VERSION}`;
const PAGES = 'estonian-ci-pages';
const OFFLINE = 'estonian-ci-offline';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('estonian-ci-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** A saved file. Audio matches its exact URL, whose ?v= names the recording; pages ignore the query. */
async function fromOffline(request, exact = false) {
  const cache = await caches.open(OFFLINE);
  return cache.match(request, { ignoreSearch: !exact, ignoreVary: true });
}

/** A 206 answer for a byte range of a cached response. */
async function ranged(request, response) {
  const range = request.headers.get('range');
  if (!range) return response;
  const buf = await response.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return new Response(buf, { status: 200, headers: response.headers });
  const size = buf.byteLength;
  let start = m[1] ? Number(m[1]) : 0;
  let end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (!m[1] && m[2]) {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function page(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(PAGES);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // A page saved for offline comes first: it names the audio version that was saved with it. A page of the
    // app shell comes next from this version's shell, never from the pages cache: a copy read before an update
    // names scripts that the update removed, and its islands would not start.
    const shell = await caches.open(SHELL);
    const hit =
      (await fromOffline(request)) ||
      (await shell.match(request, { ignoreSearch: true, ignoreVary: true })) ||
      (await caches.match(request, { ignoreSearch: true })) ||
      (await shell.match(BASE)) ||
      (await caches.match(BASE));
    return hit || new Response('Offline, and this page is not saved.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

async function audio(request) {
  const hit = await fromOffline(request, true);
  if (hit) return ranged(request, hit);
  return fetch(request);
}

async function asset(request) {
  // Assets are named by their content hash, so Vary may be ignored: a server that sends "Vary: Origin"
  // (the local preview does) would otherwise miss the cache for module scripts, which carry an Origin.
  const hit = await caches.match(request, { ignoreVary: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok && new URL(request.url).pathname.startsWith(`${BASE}_astro/`)) {
    const cache = await caches.open(SHELL);
    cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (request.mode === 'navigate') event.respondWith(page(request));
  else if (url.pathname.startsWith(`${BASE}audio/`)) event.respondWith(audio(request));
  else event.respondWith(asset(request));
});
