import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, resolve, policyView, decide, metrics, invariantErrors, exportRun, index, neighbors } from '../dist/engine.js';

test('mesma configuração reproduz a trajetória completa', () => {
  const config = { mode: 'advanced', seed: 'replay', failure: .1, strategies: ['solo', 'cooperative'] };
  const a = createGame(config), b = createGame(config);
  while (!a.done) { step(a); step(b); }
  assert.deepEqual(exportRun(a), exportRun(b));
});
test('partidas preservam recursos e ocupação sob estratégias, falhas e sementes diferentes', () => {
  for (let seed = 0; seed < 10; seed++) {
    for (const mode of ['kids', 'advanced']) {
      const game = createGame({ mode, seed, failure: .1, radius: seed % 2 + 1, focus: seed % 3 === 0 ? 'explore' : 'balanced', strategies: seed % 2 ? ['solo', 'cooperative'] : ['cooperative', 'solo'] });
      assert.deepEqual(invariantErrors(game), []);
      while (!game.done) { step(game); assert.deepEqual(invariantErrors(game), [], `${mode}, mapa ${seed}, passo ${game.tick}`); }
      assert.ok(game.deposited.length > 0, 'o sistema deve efetuar entregas');
      assert.equal(game.agents.reduce((s, a) => s + a.attempts, 0), game.tick * game.agents.length);
    }
  }
});
test('cenário infantil inicial atinge a missão de cinco cristais', () => {
  const game = createGame();
  while (!game.done && game.deposited.length < 5) step(game);
  assert.ok(game.deposited.length >= 5);
});
test('política não recebe nem é influenciada pelo conteúdo não observado', () => {
  const game = createGame({ mode: 'advanced', strategies: ['solo', 'solo'] });
  const agent = game.agents[0];
  const original = policyView(game, agent);
  for (let i = 0; i < game.board.length; i++) if (!agent.memory[i]) game.board[i] = { wall: !game.board[i].wall, gold: 'oculto', base: null };
  assert.deepEqual(policyView(game, agent), original);
  assert.deepEqual(decide(policyView(game, agent)), decide(original));
  assert.equal('board' in original, false);
});
test('terceira equipe ou memória adversária não entra no quadro compartilhado', () => {
  const game = createGame({ mode: 'advanced', strategies: ['cooperative', 'cooperative'] });
  const left = game.agents[0], right = game.agents[3];
  assert.equal(left.memory[right.pos], undefined);
  assert.equal(right.memory[left.pos], undefined);
});
function fixture() {
  const g = createGame({ mode: 'advanced' });
  g.config.failure = 0;
  g.board = g.board.map(() => ({ wall: false, gold: null, base: null }));
  g.bases.forEach((p, team) => g.board[p].base = team);
  g.agents = g.agents.slice(0, 2); g.agents[0].pos = index(3, 3); g.agents[1].pos = index(5, 3);
  g.total = 0; g.tick = 1;
  return g;
}
test('dois movimentos para o mesmo piso têm apenas um vencedor', () => {
  const g = fixture(), destination = index(4, 3);
  resolve(g, new Map([[0, { type: 'move', to: destination }], [1, { type: 'move', to: destination }]]));
  assert.equal(g.agents.filter(a => a.pos === destination).length, 1);
  assert.deepEqual(invariantErrors(g), []);
});
test('movimento para ocupante parado é bloqueado; troca simultânea é válida', () => {
  const g = fixture(); g.agents[1].pos = index(4, 3);
  const a = g.agents[0].pos, b = g.agents[1].pos;
  resolve(g, new Map([[0, { type: 'move', to: b }]]));
  assert.equal(g.agents[0].pos, a);
  resolve(g, new Map([[0, { type: 'move', to: b }], [1, { type: 'move', to: a }]]));
  assert.equal(g.agents[0].pos, b); assert.equal(g.agents[1].pos, a);
  assert.deepEqual(invariantErrors(g), []);
});
test('coleta é unitária e entrega não duplica pontuação', () => {
  const g = fixture(), a = g.agents[0];
  g.board[a.pos].gold = 'um'; g.total = 1;
  resolve(g, new Map([[a.id, { type: 'collect' }]]));
  assert.equal(a.carrying, 'um'); assert.equal(g.board[a.pos].gold, null);
  resolve(g, new Map([[a.id, { type: 'collect' }]]));
  assert.equal(a.carrying, 'um');
  a.pos = g.bases[0];
  resolve(g, new Map([[a.id, { type: 'deposit' }]]));
  resolve(g, new Map([[a.id, { type: 'deposit' }]]));
  assert.equal(g.scores[0], 1); assert.deepEqual(g.deposited, ['um']);
  assert.deepEqual(invariantErrors(g), []);
});
test('movimentos ilegais e entrega fora da base são rejeitados', () => {
  const g = fixture(), a = g.agents[0], at = a.pos;
  resolve(g, new Map([[0, { type: 'move', to: index(12, 9) }]]));
  assert.equal(a.pos, at);
  const target = neighbors(at)[0]; g.board[target].wall = true;
  resolve(g, new Map([[0, { type: 'move', to: target }]]));
  assert.equal(a.pos, at);
  a.carrying = 'um'; g.total = 1;
  resolve(g, new Map([[0, { type: 'deposit' }]]));
  assert.equal(a.carrying, 'um'); assert.equal(g.scores[0], 0);
  a.pos = index(13, 5);
  resolve(g, new Map([[0, { type: 'move', to: g.bases[1] }]]));
  assert.equal(a.pos, index(13, 5));
});
test('fim impede ações adicionais e métricas não dividem por zero', () => {
  const g = createGame(); assert.equal(metrics(g).deliveriesPer100Actions, 0);
  while (!g.done) step(g);
  const before = exportRun(g); step(g); assert.deepEqual(exportRun(g), before);
});
