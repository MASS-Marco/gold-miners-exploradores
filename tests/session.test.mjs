import test from 'node:test';
import assert from 'node:assert/strict';
import { requestedLevel, readSession, sessionKey, LAST_MODE, levelURL } from '../dist/session.js';
const mock = values => ({ getItem: key => key in values ? JSON.stringify(values[key]) : null });
test('link infantil prevalece sobre ultimo nivel e partida avancada', () => {
  const storage = mock({ [LAST_MODE]: 'advanced', [sessionKey('advanced')]: { config: { mode: 'advanced' }, tick: 42 } });
  assert.deepEqual(readSession(storage, '?nivel=exploradores'), { mode: 'kids', saved: null });
});
test('cada nivel recupera exclusivamente a propria partida', () => {
  const kids = { config: { mode: 'kids' }, tick: 5 }, advanced = { config: { mode: 'advanced' }, tick: 37 };
  const storage = mock({ [sessionKey('kids')]: kids, [sessionKey('advanced')]: advanced });
  assert.deepEqual(readSession(storage, '?nivel=exploradores').saved, kids);
  assert.deepEqual(readSession(storage, '?nivel=laboratorio').saved, advanced);
});
test('preferencia recente prevalece sobre registro legado e armazenamento bloqueado tem fallback', () => {
  const storage = mock({ [LAST_MODE]: 'kids', 'gold-miners-exploradores-v1': { config: { mode: 'advanced' } } });
  assert.equal(readSession(storage, '').mode, 'kids');
  assert.equal(readSession({ getItem() { throw Error('blocked'); } }, '?nivel=laboratorio').mode, 'advanced');
});
test('links compartilhados indicam o nivel e descartam parametros incidentais', () => {
  assert.equal(requestedLevel('?nivel=invalido'), null);
  assert.equal(levelURL('advanced', 'https://example.org/?debug=1#pessoal'), 'https://example.org/?nivel=laboratorio');
});
