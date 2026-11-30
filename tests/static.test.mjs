import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../dist/', import.meta.url);
test('manifesto, ícones e lista de cache apontam para arquivos existentes', () => {
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
  assert.equal(manifest.display, 'standalone'); assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(icon.src, root)));
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  const assets = sw.match(/const ASSETS = \[(.*?)\];/s)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  for (const asset of assets) assert.ok(existsSync(new URL(asset === './' ? 'index.html' : asset, root)), asset);
});
test('links locais HTML são resolvíveis', () => {
  for (const file of ['index.html', 'manual.html', 'analise.html', 'apresentacao.html']) {
    const html = readFileSync(new URL(file, root), 'utf8');
    for (const [, href] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (/^(https?:|data:)/.test(href)) continue;
      const path = href.split(/[?#]/)[0];
      assert.ok(existsSync(fileURLToPath(new URL(path || './', root))), `${file}: ${href}`);
    }
  }
});
