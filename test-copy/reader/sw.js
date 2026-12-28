const BUILD_ID = "sword-logo-20261206";
const CACHE_NAME = 'testcopy-app-' + BUILD_ID;
const BASE = new URL('./', self.location.href).pathname;
const SHELL = [{"url":"./404.html","revision":"83c468bda356389f3b04366002b6d24bf72e08b4765b2ee1b6aa08b28ad9a1a4"},{"url":"../assets/logo/apple-touch-icon.png","revision":"3ce588266d8e846d2aa45d0a9e7f0862ad30ececc65c0b52bbc3a735d7e408a1"},{"url":"../assets/logo/favicon.ico","revision":"22f33ed048c15652313e4929474e8bf454acb1b0887c1a78c8fd715dc2a8d9f8"},{"url":"./assets/main-CCZkz1cL.js","revision":"e7fc3b2cdd44e00af738fa1fc33c1059f1ab61afa1d859cb99c2e5e3d6cca684"},{"url":"./assets/main-tKs-0MG0.css","revision":"4cace6b41373c0f1c6059d48e7b2c5a2d3899dd7cb76156adec9a5b33e6acd88"},{"url":"./assets/opendyslexic-latin-400-italic-sb4Uqald.woff2","revision":"eb6a1bacf7e7c87a08116af4cd00a82064fbe61647b9a0d4d70a339890268f88"},{"url":"./assets/opendyslexic-latin-400-normal-nUhe5EwG.woff2","revision":"f007004af3cda5d8076e57c943f8cc8d00a0da25988b1ae1048683d60e7cac1a"},{"url":"./assets/opendyslexic-latin-700-italic-DeGJE8Fr.woff2","revision":"a20d82c2a1a0a6ab74796529aca31bfbae93e3e58f5a7360cba854dd98a15214"},{"url":"./assets/opendyslexic-latin-700-normal-Bnmt45Ln.woff2","revision":"dd9fa9c7991113b0dddefe9506a30ad26b48e302b7a8fb91719a4726e8fde85b"},{"url":"./assets/search-worker-HDupR5PD.js","revision":"7b72584555351aaf0ca86632254116e7fa18d4ff24d297187926b8cb13dad139"},{"url":"../assets/logo/sword-192.png","revision":"a63c6abc4bbaa77b38d6b610688fa322cd1079ded27cbd6351e746e9633965bf"},{"url":"../assets/logo/sword-512.png","revision":"62041b49ec192268847bd05dd9f3ec89d9e267eff5a57659f76858a5de92df33"},{"url":"./index.html","revision":"4236b5c645dc6d287db49a6fa07580dcaedf7e71c29b3e75be7dab896f468ad8"},{"url":"./site.webmanifest","revision":"87f77a77c4595ca13cf4c2cfad21e1f106895216956946a885fa64196398081a"},{"url":"./assets/reading-progress.js","revision":"47480aff98c5f12dde076644a95f078ebf9bc039692eb4f4325d9f2df6290638"},{"url":"./assets/firebase-config.js","revision":"0a296db7d28d5b4e7fd6d6d9cdd7919fae04259eab484654a804b25842506617"},{"url":"./tools.js?v=3","revision":"6530d572b204d76dcd25720f15008556c6384546f87b2af8fceb8f6f76dd56b7"},{"url":"./credits.js","revision":"b2538c13fe3aa7c04c3462ab125c58ad84940cfc1d8d3253c6f1528d8861a20d"}];
const STATE_KEY = new URL('./__armorer_state__', self.registration.scope).href;
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const ROLLBACK_DELAY = 30_000;

function versionedRequest(entry) {
  const url = new URL(entry.url, self.registration.scope);
  url.searchParams.set('__armorer_revision', entry.revision);
  return new Request(url.href);
}

async function responseMatchesRevision(response, revision) {
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  const actual = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return actual === revision;
}

async function readState(cacheName = CACHE_NAME) {
  const response = await (await caches.open(cacheName)).match(STATE_KEY);
  if (!response) return undefined;
  try { return await response.json(); } catch (error) { return undefined; }
}

async function writeState(state) {
  await (await caches.open(CACHE_NAME)).put(STATE_KEY, new Response(JSON.stringify(state), {
    headers: { 'content-type': 'application/json' }
  }));
}

async function fallbackCacheName() {
  const names = (await caches.keys()).filter((name) => name.startsWith('testcopy-app-') && name !== CACHE_NAME);
  const candidates = [];
  for (const name of names) candidates.push({ name, state: await readState(name) });
  const preferred = candidates.filter(({ state }) => !state || state.status === 'healthy');
  return (preferred.at(-1) || candidates.filter(({ state }) => state?.status !== 'rollback').at(-1))?.name;
}

async function cachedIndex(cacheName) {
  return (await caches.open(cacheName)).match(INDEX_URL, { ignoreSearch: true, ignoreVary: true });
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const responses = await Promise.all(SHELL.map(async (entry) => {
      const cacheKey = versionedRequest(entry);
      const existing = await caches.match(cacheKey, { ignoreVary: true });
      if (existing && await responseMatchesRevision(existing, entry.revision)) return [cacheKey, existing];
      const response = await fetch(new URL(entry.url, self.registration.scope), { cache: 'reload' });
      if (!response.ok) throw new Error('Failed to cache ' + entry.url);
      if (!await responseMatchesRevision(response, entry.revision)) throw new Error('Invalid shell checksum for ' + entry.url);
      return [cacheKey, response];
    }));
    await Promise.all(responses.map(([cacheKey, response]) => cache.put(cacheKey, response)));
    if (!await readState()) await writeState({ status: 'candidate', attempts: 0, attemptedAt: 0 });
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Drop shell files left in this cache by earlier builds, so an old copy is never served.
    const cache = await caches.open(CACHE_NAME);
    const current = new Set(SHELL.map((entry) => versionedRequest(entry).url));
    const keys = await cache.keys();
    await Promise.all(keys.filter((request) => new URL(request.url).searchParams.has('__armorer_revision') && !current.has(request.url)).map((request) => cache.delete(request)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'APP_HEALTHY' || event.data.buildId !== BUILD_ID) return;
  event.waitUntil((async () => {
    await writeState({ status: 'healthy', attempts: 1, attemptedAt: Date.now() });
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('testcopy-app-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname === BASE + 'tracker' || url.pathname.startsWith(BASE + 'tracker/')) return;
  if (url.pathname === BASE + 'pronunciation' || url.pathname.startsWith(BASE + 'pronunciation/')) return;
  if (url.pathname === BASE + 'library' || url.pathname.startsWith(BASE + 'library/')) return;

  const pointerPath = BASE + 'data/translation.json';
  if (url.pathname === pointerPath) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(event.request);
        if (response.ok) {
          await cache.delete(event.request, { ignoreSearch: true, ignoreVary: true });
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch (error) {
        return (await cache.match(event.request, { ignoreSearch: true, ignoreVary: true })) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith(BASE + 'data/chapters/') || url.pathname.startsWith(BASE + 'data/search/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      const state = await readState() || { status: 'candidate', attempts: 0, attemptedAt: 0 };
      const fallback = await fallbackCacheName();
      if (fallback && state.status === 'rollback') return (await cachedIndex(fallback)) || Response.error();
      if (fallback && state.status !== 'healthy') {
        if (state.attempts > 0 && Date.now() - state.attemptedAt >= ROLLBACK_DELAY) {
          await writeState({ ...state, status: 'rollback' });
          return (await cachedIndex(fallback)) || Response.error();
        }
        if (state.attempts === 0) await writeState({ ...state, attempts: 1, attemptedAt: Date.now() });
      }
      return (await cachedIndex(CACHE_NAME)) || Response.error();
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(event.request, { ignoreSearch: true, ignoreVary: true })) ||
      (await caches.match(event.request, { ignoreSearch: true, ignoreVary: true })) || fetch(event.request);
  })());
});
