const CACHE = 'gold-miners-exploradores-v2.0.1-docs-20261130';
const ASSETS = ['./', './index.html', './style.css', './app.js', './session.js', './engine.js', './benchmark.js', './manual.html', './analise.html', './apresentacao.html', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
function resourceAliases(path) {
  const url = new URL(path, self.registration.scope);
  const aliases = [url.href];
  // A hospedagem publica HTML também sem extensão e index.html como a raiz.
  if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0, -10);
  else if (url.pathname.endsWith('.html')) url.pathname = url.pathname.slice(0, -5);
  if (!aliases.includes(url.href)) aliases.push(url.href);
  return aliases;
}
const ALLOWED_URLS = new Set(ASSETS.flatMap(resourceAliases));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    for (const path of ASSETS) {
      const request = new Request(new URL(path, self.registration.scope), { cache: 'reload', credentials: 'same-origin' });
      const response = await fetch(request);
      const aliases = resourceAliases(path);
      // Aceitar somente o próprio arquivo ou seu endereço canônico conhecido.
      // Redirecionamentos para login, outras páginas ou domínios continuam proibidos.
      if (!response.ok || !aliases.includes(response.url)) throw new Error('Recurso indisponível para cache: ' + path);
      let stored = response;
      if (response.redirected) {
        const headers = new Headers(response.headers);
        headers.delete('content-encoding'); headers.delete('content-length');
        stored = new Response(response.body, { status: response.status, statusText: response.statusText, headers });
      }
      for (const alias of aliases) await cache.put(alias, stored.clone());
    }
  }));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('gold-miners-exploradores-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Somente os arquivos públicos do jogo entram no cache; não interceptar login.
  if (!ALLOWED_URLS.has(url.origin + url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(new Request(url.origin + url.pathname));
    return saved || fetch(event.request);
  }));
});
