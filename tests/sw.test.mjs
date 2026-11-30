import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
const scope = 'https://example.test/jogo/';
function harness(destination = url => url.replace(/index\.html$/, '').replace(/\.html$/, '')) {
  const handlers = new Map(), saved = new Map();
  const key = request => typeof request === 'string' ? request : request.url;
  const cache = {
    put: async (request, response) => saved.set(key(request), response.clone()),
    match: async request => saved.get(key(request))?.clone()
  };
  runInNewContext(source, {
    URL, Request, Response, Headers,
    self: { registration: { scope }, location: { origin: new URL(scope).origin }, addEventListener: (name, handler) => handlers.set(name, handler) },
    caches: { open: async () => cache },
    fetch: async request => {
      const response = new Response('conteúdo de ' + request.url, { headers: { 'content-type': request.url.endsWith('.html') ? 'text/html' : 'text/plain' } });
      const url = destination(request.url);
      Object.defineProperties(response, { url: { value: url }, redirected: { value: url !== request.url } });
      return response;
    }
  });
  return {
    saved,
    install() { let promise; handlers.get('install')({ waitUntil: value => { promise = value; } }); return promise; },
    fetch(path) { let promise; handlers.get('fetch')({ request: new Request(new URL(path, scope)), respondWith: value => { promise = value; } }); return promise; }
  };
}

test('cache aceita os endereços canônicos HTML da hospedagem e serve ambos offline', async () => {
  const sw = harness(); await sw.install();
  for (const path of ['index.html', './', 'manual.html', 'manual', 'analise', 'apresentacao']) {
    const response = await sw.fetch(path);
    assert.ok(response?.ok, path);
    assert.equal(response.redirected, false, path);
    assert.match(await response.text(), /conteúdo/);
  }
  assert.ok((await sw.fetch('./?nivel=laboratorio'))?.ok);
  assert.equal(sw.fetch('login'), undefined);
  assert.equal(sw.fetch('https://elsewhere.test/manual'), undefined);
});

test('cache funciona também em servidor sem redirecionamentos', async () => {
  const sw = harness(url => url); await sw.install();
  assert.ok((await sw.fetch('manual.html'))?.ok);
  assert.ok((await sw.fetch('manual'))?.ok);
});

test('cache rejeita destinos de autenticação e outras páginas', async () => {
  for (const destination of [scope + 'login', scope + 'manual?login=1', scope + 'apresentacao']) {
    const sw = harness(url => url.endsWith('manual.html') ? destination : url);
    await assert.rejects(sw.install(), /Recurso indisponível para cache/);
    assert.equal(sw.saved.has(scope + 'manual.html'), false);
  }
});

test('cache rejeita redirecionamentos para outro domínio', async () => {
  const sw = harness(url => url.endsWith('manual.html') ? 'https://elsewhere.test/manual' : url);
  await assert.rejects(sw.install(), /Recurso indisponível para cache/);
  assert.equal(sw.saved.has(scope + 'manual.html'), false);
});
