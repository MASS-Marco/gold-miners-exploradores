import { createGame, step, metrics } from './engine.js';
self.onmessage = ({ data: config }) => {
  const rows = [], totals = { cooperative: 0, solo: 0 };
  for (let map = 0; map < 3; map++) {
    const seed = map === 0 ? config.seed : `${config.seed}:${map}`;
    const row = { seed, cooperative: 0, solo: 0 };
    for (const swap of [false, true]) {
      const game = createGame({ ...config, mode: 'advanced', seed, strategies: swap ? ['solo', 'cooperative'] : ['cooperative', 'solo'] });
      while (!game.done) step(game);
      const { scores } = metrics(game);
      row.cooperative += scores[swap ? 1 : 0]; row.solo += scores[swap ? 0 : 1];
    }
    rows.push(row); totals.cooperative += row.cooperative; totals.solo += row.solo;
  }
  self.postMessage({ rows, totals });
};
