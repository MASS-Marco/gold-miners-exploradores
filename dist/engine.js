// Simulador educativo independente. As políticas recebem apenas observações e memória.
export const VERSION = '0.2.1';
export const WIDTH = 15;
export const HEIGHT = 11;
const size = WIDTH * HEIGHT;
const xy = i => [i % WIDTH, Math.floor(i / WIDTH)];
export const index = (x, y) => y * WIDTH + x;
export function neighbors(i) {
  const [x, y] = xy(i);
  return [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]
    .filter(([a, b]) => a >= 0 && a < WIDTH && b >= 0 && b < HEIGHT)
    .map(([a, b]) => index(a, b));
}
function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function random(seed) {
  let s = hash(seed);
  return () => {
    s += 0x6D2B79F5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(items, rng) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
function connected(board) {
  const start = board.findIndex(c => !c.wall);
  const seen = new Set([start]);
  const queue = [start];
  for (let k = 0; k < queue.length; k++) {
    for (const n of neighbors(queue[k])) if (!board[n].wall && !seen.has(n)) {
      seen.add(n); queue.push(n);
    }
  }
  return seen.size === board.filter(c => !c.wall).length;
}
export function createGame(options = {}) {
  const mode = options.mode === 'advanced' ? 'advanced' : 'kids';
  const config = {
    mode, seed: String(options.seed ?? '42').slice(0, 40),
    strategies: [options.strategies?.[0] === 'solo' ? 'solo' : 'cooperative', options.strategies?.[1] === 'cooperative' ? 'cooperative' : 'solo'],
    radius: mode === 'kids' ? 2 : (Number(options.radius) === 2 ? 2 : 1),
    failure: mode === 'advanced' && Number(options.failure) === 0.1 ? 0.1 : 0,
    focus: options.focus === 'explore' ? 'explore' : 'balanced',
    maxTicks: mode === 'kids' ? 240 : 360
  };
  const rng = random(config.seed);
  const board = Array.from({ length: size }, () => ({ wall: false, gold: null, base: null }));
  const bases = [index(0, 5), index(14, 5)];
  board[bases[0]].base = 0;
  if (mode === 'advanced') board[bases[1]].base = 1;
  const protectedCells = new Set([bases[0], bases[1], index(1, 4), index(1, 5), index(1, 6), index(13, 4), index(13, 5), index(13, 6)]);
  const candidates = shuffle(Array.from({ length: size }, (_, i) => i).filter(i => i < size / 2 && !protectedCells.has(i) && !protectedCells.has(size - 1 - i)), rng);
  let walls = 0;
  for (const i of candidates) {
    if (walls >= 24) break;
    const mirror = size - 1 - i;
    board[i].wall = board[mirror].wall = true;
    if (connected(board)) walls += i === mirror ? 1 : 2;
    else board[i].wall = board[mirror].wall = false;
  }
  const goldCells = shuffle(Array.from({ length: size }, (_, i) => i).filter(i => i < Math.floor(size / 2) && !board[i].wall && !protectedCells.has(i) && !protectedCells.has(size - 1 - i)), rng);
  const total = mode === 'kids' ? 18 : 28;
  for (let i = 0; i < total / 2; i++) {
    board[goldCells[i]].gold = `g${i * 2}`;
    board[size - 1 - goldCells[i]].gold = `g${i * 2 + 1}`;
  }
  const names = ['Luma', 'Téo', 'Bia', 'Ivo', 'Nina', 'Zeca'];
  const agents = Array.from({ length: mode === 'kids' ? 3 : 6 }, (_, id) => ({
    id, name: names[id], team: Math.floor(id / 3), pos: index(id < 3 ? 1 : 13, 4 + id % 3),
    carrying: null, memory: {}, visits: {}, target: null, path: [],
    goal: 'Explorar', reason: 'Vou observar o que está perto antes de decidir.',
    lastAction: 'Pronto', moves: 0, attempts: 0, blocked: 0, delivered: 0
  }));
  const game = { version: VERSION, config, board, bases, agents, tick: 0, total,
    scores: [0, 0], deposited: [], shared: [{}, {}], messages: 0,
    reservations: [{}, {}], events: [], trace: [], done: false, endReason: null };
  observe(game, false);
  return game;
}
export function observe(game, countMessages = true) {
  for (const agent of game.agents) {
    const [x, y] = xy(agent.pos);
    const ownBase = game.bases[agent.team];
    agent.memory[ownBase] = { ...game.board[ownBase], tick: game.tick };
    agent.visible = [];
    for (let dy = -game.config.radius; dy <= game.config.radius; dy++) {
      for (let dx = -game.config.radius; dx <= game.config.radius; dx++) {
        if (x + dx < 0 || x + dx >= WIDTH || y + dy < 0 || y + dy >= HEIGHT) continue;
        const i = index(x + dx, y + dy);
        agent.memory[i] = { ...game.board[i], tick: game.tick };
        agent.visible.push(i);
      }
    }
    if (game.config.strategies[agent.team] === 'cooperative') {
      for (const i of agent.visible) game.shared[agent.team][i] = { ...agent.memory[i] };
      if (countMessages) game.messages++;
    }
  }
  for (const agent of game.agents) if (game.config.strategies[agent.team] === 'cooperative') {
    for (const [i, cell] of Object.entries(game.shared[agent.team])) {
      if (!agent.memory[i] || cell.tick >= agent.memory[i].tick) agent.memory[i] = { ...cell };
    }
  }
}
// Esta fronteira é deliberada: nenhuma referência ao tabuleiro global entra em decide().
export function policyView(game, agent) {
  return {
    id: agent.id, team: agent.team, pos: agent.pos, carrying: agent.carrying,
    memory: structuredClone(agent.memory), visits: { ...agent.visits },
    base: game.bases[agent.team], tick: game.tick,
    strategy: game.config.strategies[agent.team], focus: game.config.focus,
    reserved: { ...game.reservations[agent.team] },
    nearbyAgents: game.agents.filter(a => a.id !== agent.id && agent.visible.includes(a.pos)).map(a => ({ pos: a.pos, team: a.team }))
  };
}
function routeMap(view) {
  const routes = new Map([[view.pos, []]]);
  const queue = [view.pos];
  for (let j = 0; j < queue.length; j++) {
    const at = queue[j];
    // Alterna desempates, sem conhecer o mapa ainda não observado.
    const order = neighbors(at);
    const rotation = (view.id + view.tick) % order.length;
    const next = [...order.slice(rotation), ...order.slice(0, rotation)];
    for (const n of next) {
      const cell = view.memory[n];
      if (routes.has(n) || !cell || cell.wall || (cell.base !== null && cell.base !== view.team)) continue;
      routes.set(n, [...routes.get(at), n]); queue.push(n);
    }
  }
  return routes;
}
export function decide(view) {
  const here = view.memory[view.pos];
  if (view.carrying && view.pos === view.base) return { type: 'deposit', goal: 'Entregar', reason: 'Cheguei à minha base com um cristal. Vou entregá-lo.', path: [], target: view.base };
  if (!view.carrying && here?.gold) return { type: 'collect', goal: 'Coletar', reason: 'Vejo um cristal aqui e minha mochila está vazia.', path: [], target: view.pos };
  const routes = routeMap(view);
  let target;
  let goal;
  let reason;
  if (view.carrying) {
    target = view.base; goal = 'Entregar'; reason = 'Minha mochila leva um cristal. Preciso voltar à base.';
  } else {
    const reserved = i => view.strategy === 'cooperative' && view.reserved[i] !== undefined && view.reserved[i] !== view.id;
    const gold = [...routes.keys()].filter(i => view.memory[i]?.gold && !reserved(i));
    gold.sort((a, b) => routes.get(a).length - routes.get(b).length || a - b);
    const exploreFirst = view.focus === 'explore' && Object.keys(view.memory).length < size * 0.55;
    if (gold.length && !exploreFirst) {
      target = gold[0]; goal = 'Buscar cristal';
      reason = view.strategy === 'cooperative' ? 'Conheço um cristal livre. Reservarei esse alvo para evitar trabalho repetido.' : 'Lembro de um cristal perto. Vou buscá-lo usando minha própria memória.';
    } else {
      const frontier = [...routes.keys()].filter(i => !reserved(i) && neighbors(i).some(n => !view.memory[n]));
      frontier.sort((a, b) => routes.get(a).length + (view.visits[a] || 0) * 3 - routes.get(b).length - (view.visits[b] || 0) * 3 || hash(`${view.id}:${a}`) - hash(`${view.id}:${b}`));
      target = frontier[0]; goal = 'Explorar'; reason = 'Quero chegar à borda do mapa conhecido para descobrir novas células.';
      if (target === undefined && gold.length) {
        target = gold[0]; goal = 'Buscar cristal'; reason = 'Já explorei o mapa acessível. Vou buscar um cristal conhecido.';
      }
    }
  }
  const path = routes.get(target) || [];
  if (!path.length) return { type: 'wait', goal: 'Observar', reason: 'Não tenho um alvo acessível agora. Vou observar novamente.', path: [], target: null };
  // Desvio local quando o próximo passo ficou repetidamente ocupado.
  let next = path[0];
  if (view.nearbyAgents.some(a => a.pos === next) && (view.visits[view.pos] || 0) > 2 && view.tick % 3 === view.id % 3) {
    const free = neighbors(view.pos).filter(i => view.memory[i] && !view.memory[i].wall && (view.memory[i].base === null || view.memory[i].base === view.team) && !view.nearbyAgents.some(a => a.pos === i));
    free.sort((a, b) => (view.visits[a] || 0) - (view.visits[b] || 0));
    if (free.length) { next = free[0]; reason = 'Há um agente no caminho. Vou dar passagem e recalcular a rota.'; }
  }
  return { type: 'move', to: next, goal, reason, path: next === path[0] ? path : [next], target };
}
function event(game, agent, text, kind) {
  game.events.unshift({ tick: game.tick, agent: agent.name, id: agent.id, team: agent.team, text, kind });
  game.events = game.events.slice(0, 60);
}
export function step(game) {
  if (game.done) return game;
  game.tick++;
  observe(game);
  game.reservations = [{}, {}];
  const n = game.agents.length;
  const shift = game.tick % n;
  const order = [...game.agents.slice(shift), ...game.agents.slice(0, shift)];
  const actions = new Map();
  for (const a of order) {
    a.visits[a.pos] = (a.visits[a.pos] || 0) + 1;
    const action = decide(policyView(game, a));
    actions.set(a.id, action);
    Object.assign(a, { target: action.target, path: action.path, goal: action.goal, reason: action.reason });
    if (action.target !== null && !a.carrying && game.config.strategies[a.team] === 'cooperative') game.reservations[a.team][action.target] = a.id;
  }
  resolve(game, actions, order);
  game.trace.push({ tick: game.tick, scores: [...game.scores], actions: game.agents.map(a => ({ id: a.id, action: a.lastAction, pos: a.pos, carrying: a.carrying })) });
  if (game.deposited.length === game.total || game.tick >= game.config.maxTicks) {
    game.done = true;
    game.endReason = game.deposited.length === game.total ? 'collected' : 'limit';
  }
  return game;
}
export function resolve(game, actions, order = game.agents) {
  const moves = new Map();
  const claimed = new Set();
  for (const a of order) {
    const act = actions.get(a.id) || { type: 'wait' };
    a.attempts++;
    // Choque externo fixado por semente, passo e identidade: não depende da política.
    const failed = random(`${game.config.seed}:${game.tick}:${a.id}:failure`)() < game.config.failure;
    if (failed && act.type !== 'wait') {
      a.lastAction = 'Falha simulada'; event(game, a, 'A ação falhou. A mochila foi preservada.', 'failure'); continue;
    }
    if (act.type === 'collect' && !a.carrying && game.board[a.pos].gold) {
      a.carrying = game.board[a.pos].gold; game.board[a.pos].gold = null;
      a.lastAction = 'Coletou'; event(game, a, 'Guardou um cristal na mochila.', 'collect');
    } else if (act.type === 'deposit' && a.carrying && a.pos === game.bases[a.team]) {
      game.deposited.push(a.carrying); a.carrying = null; game.scores[a.team]++; a.delivered++;
      a.lastAction = 'Entregou'; event(game, a, 'Entregou um cristal na base. +1 ponto!', 'deposit');
    } else if (act.type === 'move' && neighbors(a.pos).includes(act.to) && !game.board[act.to].wall && (game.board[act.to].base === null || game.board[act.to].base === a.team)) {
      const base = game.board[act.to].base === a.team;
      if (base || !claimed.has(act.to)) {
        moves.set(a.id, act.to); if (!base) claimed.add(act.to);
      } else { a.lastAction = 'Aguardou passagem'; a.blocked++; }
    } else a.lastAction = 'Observou';
  }
  // Resolve todos os movimentos juntos. Ciclos são permitidos; entrar numa célula
  // de um agente que permanece nela é proibido. A base aceita aliados juntos.
  let changed = true;
  while (changed) {
    changed = false;
    for (const [id, to] of moves) {
      const agent = game.agents.find(a => a.id === id);
      if (game.board[to].base === agent.team) continue;
      if (game.agents.some(a => a.id !== id && a.pos === to && !moves.has(a.id))) {
        moves.delete(id); agent.lastAction = 'Aguardou passagem'; agent.blocked++; changed = true;
      }
    }
  }
  for (const [id, to] of moves) {
    const a = game.agents.find(a => a.id === id);
    a.pos = to; a.moves++; a.lastAction = 'Moveu';
  }
}
export function metrics(game) {
  const attempts = game.agents.reduce((sum, a) => sum + a.attempts, 0);
  const delivered = game.deposited.length;
  const knowledge = new Set(game.agents.flatMap(a => Object.keys(a.memory)));
  return {
    tick: game.tick, delivered, total: game.total, scores: [...game.scores],
    efficacy: delivered / game.total,
    deliveriesPer100Actions: attempts ? delivered / attempts * 100 : 0,
    attempts, moves: game.agents.reduce((sum, a) => sum + a.moves, 0),
    blocked: game.agents.reduce((sum, a) => sum + a.blocked, 0),
    messages: game.messages, coverage: knowledge.size / size,
    carrying: game.agents.filter(a => a.carrying).length
  };
}
export function invariantErrors(game) {
  const errors = [];
  const resources = [...game.board.map(c => c.gold).filter(Boolean), ...game.agents.map(a => a.carrying).filter(Boolean), ...game.deposited];
  if (resources.length !== game.total || new Set(resources).size !== game.total) errors.push('Conservação ou unicidade dos cristais');
  if (game.scores.reduce((a, b) => a + b, 0) !== game.deposited.length) errors.push('Placar diverge das entregas');
  const occupied = new Set();
  for (const a of game.agents) {
    if (!game.board[a.pos] || game.board[a.pos].wall) errors.push('Agente fora do piso');
    if (game.board[a.pos]?.base === null && occupied.has(a.pos)) errors.push('Ocupação duplicada');
    if (game.board[a.pos]?.base !== null && game.board[a.pos]?.base !== a.team) errors.push('Base adversária ocupada');
    occupied.add(a.pos);
  }
  return errors;
}
export function exportRun(game) {
  return { simulator: 'gold-miners-exploradores', version: VERSION, rules: 'educational-v1',
    config: structuredClone(game.config), metrics: metrics(game),
    done: game.done, endReason: game.endReason, trace: structuredClone(game.trace),
    limits: 'Simulação educativa. Não mede desempenho de linguagens nem aprendizagem humana; não implementa integralmente o MAPC 2006.' };
}
