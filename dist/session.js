// Cada nível conserva sua própria partida. O link explícito tem prioridade.
export const LAST_MODE = 'gold-miners-last-mode';
export const sessionKey = mode => `gold-miners-exploradores-v2-${mode}`;
export function requestedLevel(search) {
  const level = new URLSearchParams(search).get('nivel');
  return level === 'laboratorio' ? 'advanced' : level === 'exploradores' ? 'kids' : null;
}
export function readSession(storage, search) {
  const read = key => { try { return JSON.parse(storage.getItem(key)); } catch { return null; } };
  const legacy = read('gold-miners-exploradores-v1');
  const last = read(LAST_MODE);
  const mode = requestedLevel(search) || ((last === 'kids' || last === 'advanced') ? last : legacy?.config?.mode === 'advanced' ? 'advanced' : 'kids');
  const saved = read(sessionKey(mode)) || (legacy?.config?.mode === mode ? legacy : null);
  return { mode, saved: saved?.config?.mode === mode ? saved : null };
}
export function levelURL(mode, href) {
  const url = new URL(href);
  url.search = ''; url.hash = '';
  url.searchParams.set('nivel', mode === 'advanced' ? 'laboratorio' : 'exploradores');
  return url.href;
}
