import { createGame, step, metrics, exportRun, WIDTH, HEIGHT } from './engine.js';
import { readSession, sessionKey, LAST_MODE, levelURL } from './session.js';
const $ = id => document.getElementById(id);
let storage;
try { storage = localStorage; } catch { storage = { getItem: () => null, setItem: () => {} }; }
const initial = readSession(storage, location.search);
const saved = initial.saved;
let game = createGame({ ...saved?.config, mode: initial.mode });
if (Number.isInteger(saved?.tick) && saved.tick >= 0 && saved.tick <= game.config.maxTicks) for (let i = 0; i < saved.tick; i++) step(game);
let selected = Number.isInteger(saved?.selected) && saved.selected >= 0 && saved.selected < game.agents.length ? saved.selected : 0;
let discoveries = { memory: false, cooperation: false, explain: false, ...saved?.discoveries };
let running = false;
let timer;
let installPrompt;
let toastTimer;
let comparisonWorker;
const canvas = $('board');
const ctx = canvas.getContext('2d');
const C = 60;
function text(id, content) { $(id).textContent = content; }
function persist() { try {
  storage.setItem(sessionKey(game.config.mode), JSON.stringify({ config: game.config, tick: game.tick, selected, discoveries }));
  storage.setItem(LAST_MODE, JSON.stringify(game.config.mode));
} catch { /* O jogo continua disponível sem armazenamento. */ } }
function toast(message) { text('toast', message); $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 4500); }
function stop() { running = false; clearInterval(timer); }
function start() {
  if (game.done) return;
  running = true;
  clearInterval(timer);
  timer = setInterval(advance, Number($('speed').value));
  render();
}
function advance() {
  const prior = game.deposited.length;
  step(game);
  if (game.config.mode === 'kids' && game.deposited.length >= 5 && game.config.strategies[0] === 'cooperative') discoveries.cooperation = true;
  if (game.config.mode === 'kids' && prior < 5 && game.deposited.length >= 5) toast('Missão cumprida! 5 cristais na base. Continue explorando a mina.');
  if (game.done) stop();
  persist(); render();
}
function reset(options = game.config) {
  stop(); game = createGame(options); selected = Math.min(selected, game.agents.length - 1);
  comparisonWorker?.terminate(); comparisonWorker = null;
  $('compare').disabled = false; text('compare', 'Comparar estratégias'); $('comparison').hidden = true;
  syncControls(); buildAgentTabs(); persist(); render();
}
function switchMode(mode) {
  if (game.config.mode === mode) return;
  persist();
  // Navegar pelo link mantém a partida do outro nível e evita misturar controles.
  location.assign(levelURL(mode, location.href));
}
function syncControls() {
  const advanced = game.config.mode === 'advanced';
  history.replaceState(null, '', levelURL(game.config.mode, location.href));
  document.body.dataset.mode = game.config.mode;
  document.title = `${advanced ? 'Laboratório' : 'Exploradores'} · Gold Miners`;
  $('discovery-trail').hidden = advanced;
  $('research-note').hidden = !advanced;
  $('mode-kids').setAttribute('aria-pressed', String(!advanced));
  $('mode-advanced').setAttribute('aria-pressed', String(advanced));
  $('advanced-settings').hidden = !advanced;
  $('cooperate-label').hidden = advanced;
  $('focus').value = game.config.focus;
  $('cooperate').checked = game.config.strategies[0] === 'cooperative';
  $('seed').value = game.config.seed;
  $('strategy-a').value = game.config.strategies[0];
  $('strategy-b').value = game.config.strategies[1];
  $('radius').value = String(game.config.radius);
  $('failure').value = String(game.config.failure);
  text('mode-note', advanced ? 'Nível 2 · decisões, cooperação e experimentos reproduzíveis' : 'Nível 1 · primeiras descobertas · sugestão: 8+ com mediação');
  text('mission-title', advanced ? 'Experimento: qual equipe entrega mais cristais?' : 'Missão: leve 5 cristais para a base.');
  text('mission-description', advanced ? 'Compare políticas sob a mesma visão local. Troque os lados antes de tirar conclusões.' : 'Observe, dê uma direção à equipe e descubra como cada robô decide.');
  text('belief-label', advanced ? 'Crenças · informação disponível' : 'O que eu sei');
  text('desire-label', advanced ? 'Objetivo · resultado desejado' : 'O que eu quero');
  text('intention-label', advanced ? 'Plano escolhido · próxima ação' : 'O que vou fazer');
  text('stat-last-label', advanced ? 'JADE × CORAL' : 'EQUIPE EM CAMPO');
  text('stat-last-note', advanced ? 'Cristais entregues por cada equipe' : 'Uma mochila, um cristal por vez');
  text('seed-label', `Mapa ${game.config.seed}`);
  $('share-kids').value = levelURL('kids', location.href);
  $('share-advanced').value = levelURL('advanced', location.href);
}
function buildAgentTabs() {
  $('agent-tabs').replaceChildren();
  for (const a of game.agents) {
    const button = document.createElement('button');
    button.dataset.agent = a.id; button.className = a.team ? 'coral' : '';
    const dot = document.createElement('i'); dot.setAttribute('aria-hidden', 'true');
    button.append(dot, document.createTextNode(a.name));
    button.addEventListener('click', () => { selected = a.id; persist(); render(); });
    $('agent-tabs').append(button);
  }
}
function render() {
  const m = metrics(game), a = game.agents[selected];
  const advanced = game.config.mode === 'advanced';
  text('stat-delivered', m.delivered); text('stat-total', ` / ${m.total}`);
  $('stat-coverage').innerHTML = `${Math.round(m.coverage * 100)}<small>%</small>`;
  $('stat-tick').innerHTML = `${m.tick}<small> / ${game.config.maxTicks}</small>`;
  $('stat-last').innerHTML = advanced ? `${m.scores[0]}<small> × </small>${m.scores[1]}` : '3<small> exploradores</small>';
  $('score-meter').style.width = `${m.efficacy * 100}%`;
  text('mission-progress', advanced ? `${m.scores[0]} × ${m.scores[1]}` : `${Math.min(m.delivered, 5)} / 5${m.delivered >= 5 ? ' ✓' : ''}`);
  text('run-status', game.done ? '● Missão encerrada' : running ? '● Explorando' : game.tick ? '● Em pausa' : '● Pronta para explorar');
  text('play', running ? 'Ⅱ Pausar' : game.tick ? '▶ Continuar' : '▶ Iniciar missão');
  $('play').disabled = game.done; $('step').disabled = game.done;
  for (const button of $('agent-tabs').children) button.setAttribute('aria-pressed', String(Number(button.dataset.agent) === selected));
  text('agent-name', a.name); text('agent-role', `Equipe ${a.team ? 'Coral' : 'Jade'} · ${game.config.strategies[a.team] === 'cooperative' ? 'compartilha descobertas' : 'memória individual'}`);
  text('bag', a.carrying ? '◆ 1 cristal' : 'Mochila vazia');
  const knownGold = Object.values(a.memory).filter(c => c.gold).length;
  text('belief', `Conheço ${Object.keys(a.memory).length} de ${WIDTH * HEIGHT} células e lembro de ${knownGold} ${knownGold === 1 ? 'cristal' : 'cristais'}. Essa memória pode estar desatualizada.`);
  text('desire', a.goal === 'Entregar' ? 'Levar o cristal que carrego até a base da minha equipe.' : game.config.focus === 'explore' ? 'Descobrir o mapa e depois levar cristais para a base.' : 'Encontrar cristais e ajudar minha equipe a entregá-los na base.');
  text('intention', a.reason); text('agent-action', `Última ação: ${a.lastAction.toLowerCase()}`);
  text('journal-count', `PASSO ${game.tick}`);
  if (game.events.length) {
    $('events').replaceChildren();
    for (const e of game.events.slice(0, 8)) {
      const li = document.createElement('li');
      const icon = document.createElement('span'); icon.className = `event-icon ${e.kind}`; icon.textContent = e.kind === 'deposit' ? '✓' : e.kind === 'failure' ? '!' : '◆';
      const body = document.createElement('div'), name = document.createElement('strong'), time = document.createElement('small');
      name.textContent = `${e.agent} `; time.textContent = `PASSO ${e.tick} · EQUIPE ${e.team ? 'CORAL' : 'JADE'}`;
      body.append(name, document.createTextNode(e.text), time); li.append(icon, body); $('events').append(li);
    }
  } else $('events').innerHTML = '<li class="empty-event">Tudo pronto! Inicie a missão para acompanhar as descobertas.</li>';
  text('efficacy', `${(m.efficacy * 100).toFixed(1).replace('.', ',')}%`);
  text('efficiency', m.deliveriesPer100Actions.toFixed(2).replace('.', ','));
  text('blocked', m.blocked); text('messages', m.messages);
  const progress = [discoveries.memory && game.tick >= 3, discoveries.cooperation, discoveries.explain];
  for (let i = 0; i < progress.length; i++) {
    $(`discovery-${i + 1}`).classList.toggle('complete', progress[i]);
    text(`discovery-status-${i + 1}`, progress[i] ? 'Concluída ✓' : 'Para descobrir');
  }
  $('finish-banner').hidden = !game.done;
  if (game.done) {
    text('finish-title', game.endReason === 'collected' ? 'Todos os cristais entregues!' : 'Tempo de explorar concluído');
    const winner = m.scores[0] === m.scores[1] ? 'Empate entre as equipes.' : `A equipe ${m.scores[0] > m.scores[1] ? 'Jade' : 'Coral'} entregou mais.`;
    text('finish-text', `${m.delivered} de ${m.total} cristais em ${game.tick} passos. ${advanced ? winner : 'Como a cooperação ajudou sua equipe?'}`);
  }
  text('view-explanation', $('vision').value === 'world' ? 'Ver o mapa não muda o que os robôs sabem.' : `Memória de ${a.name} na última decisão. Áreas escuras ainda são desconhecidas.`);
  canvas.setAttribute('aria-label', `Mina, passo ${game.tick}. ${m.delivered} de ${m.total} cristais entregues. Agente selecionado: ${a.name}, ${a.goal}. Consulte as decisões e o diário ao lado.`);
  draw();
}
function round(x, y, w, h, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function gem(x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.shadowColor = '#efc766'; ctx.shadowBlur = 11;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(12, -3); ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.lineTo(-12, -3); ctx.closePath(); ctx.fillStyle = '#edba56'; ctx.fill();
  ctx.shadowBlur = 0; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 10); ctx.lineTo(-12, -3); ctx.closePath(); ctx.fillStyle = '#fce3a1'; ctx.fill();
  ctx.restore();
}
function draw() {
  const selectedAgent = game.agents[selected];
  const fog = $('vision').value === 'agent';
  ctx.clearRect(0, 0, 900, 660);
  for (let i = 0; i < game.board.length; i++) {
    const x = (i % WIDTH) * C, y = Math.floor(i / WIDTH) * C;
    const cell = fog ? selectedAgent.memory[i] : game.board[i];
    round(x + 1, y + 1, C - 2, C - 2, 5, !cell ? '#102e2a' : (i + Math.floor(i / WIDTH)) % 2 ? '#244b40' : '#284f43');
    if (!cell) { ctx.fillStyle = '#295045'; ctx.beginPath(); ctx.arc(x + 30, y + 30, 1.7, 0, Math.PI * 2); ctx.fill(); continue; }
    ctx.fillStyle = '#496a4f';
    if (i % 3 === 0) { ctx.fillRect(x + 9, y + 44, 2, 4); ctx.fillRect(x + 12, y + 42, 2, 6); }
    if (cell.wall) {
      ctx.fillStyle = '#1d382f'; ctx.beginPath(); ctx.ellipse(x + 31, y + 42, 23, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 10, y + 34); ctx.lineTo(x + 17, y + 14); ctx.lineTo(x + 36, y + 10); ctx.lineTo(x + 49, y + 28); ctx.lineTo(x + 42, y + 43); ctx.lineTo(x + 19, y + 43); ctx.closePath(); ctx.fillStyle = '#627365'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 17, y + 14); ctx.lineTo(x + 36, y + 10); ctx.lineTo(x + 30, y + 31); ctx.lineTo(x + 10, y + 34); ctx.closePath(); ctx.fillStyle = '#84917a'; ctx.fill();
      ctx.strokeStyle = '#a1a58b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 18, y + 16); ctx.lineTo(x + 32, y + 13); ctx.stroke();
    }
    if (cell.base !== null) {
      const color = cell.base ? '#ed9d87' : '#8cdcc0';
      round(x + 5, y + 7, 50, 46, 10, cell.base ? '#6a4e42' : '#346553');
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(x + 12, y + 24, 35, 22);
      ctx.beginPath(); ctx.moveTo(x + 10, y + 23); ctx.lineTo(x + 29, y + 11); ctx.lineTo(x + 50, y + 23); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      ctx.font = 'bold 12px system-ui'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(cell.base ? 'C' : 'J', x + 30, y + 40);
    }
    if (cell.gold) gem(x + 30, y + 30);
  }
  if (selectedAgent.path.length) {
    ctx.beginPath(); ctx.moveTo((selectedAgent.pos % WIDTH) * C + 30, Math.floor(selectedAgent.pos / WIDTH) * C + 30);
    for (const p of selectedAgent.path) { if (fog && !selectedAgent.memory[p]) break; ctx.lineTo((p % WIDTH) * C + 30, Math.floor(p / WIDTH) * C + 30); }
    ctx.strokeStyle = '#dbedb955'; ctx.lineWidth = 3; ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const a of game.agents) {
    if (fog && a.id !== selected && !selectedAgent.visible.includes(a.pos)) continue;
    const overlap = game.agents.filter(b => b.pos === a.pos).length;
    const offset = overlap > 1 ? (a.id % 3 - 1) * 12 : 0;
    const x = (a.pos % WIDTH) * C + 30 + offset, y = Math.floor(a.pos / WIDTH) * C + 28;
    const color = a.team ? '#f1a58d' : '#a7e9c7';
    if (a.id === selected) { ctx.strokeStyle = '#ffe4a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 3, 25, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#102c2888'; ctx.beginPath(); ctx.ellipse(x, y + 19, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    round(x - 13, y + 10, 9, 9, 3, '#567e68'); round(x + 4, y + 10, 9, 9, 3, '#567e68');
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 15); ctx.lineTo(x, y - 21); ctx.stroke();
    round(x - 18, y - 14, 36, 29, 9, color); round(x - 13, y - 7, 26, 13, 5, '#264c40');
    ctx.fillStyle = '#ffefb6'; ctx.beginPath(); ctx.arc(x - 6, y - 1, 2.6, 0, Math.PI * 2); ctx.arc(x + 6, y - 1, 2.6, 0, Math.PI * 2); ctx.fill();
    if (a.carrying) gem(x + 19, y - 13, .55);
    ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#f0f3d9'; ctx.fillText(a.name, x, y + 31);
  }
}
$('play').addEventListener('click', () => { if (running) { stop(); render(); } else start(); });
$('step').addEventListener('click', () => { stop(); advance(); });
for (const id of ['restart', 'finish-restart']) $(id).addEventListener('click', () => reset());
$('speed').addEventListener('change', () => { if (running) start(); });
$('vision').addEventListener('change', () => { if ($('vision').value === 'agent') discoveries.memory = true; persist(); render(); });
$('see-memory').addEventListener('click', () => { $('vision').value = 'agent'; discoveries.memory = true; persist(); render(); });
$('mode-kids').addEventListener('click', () => switchMode('kids'));
$('mode-advanced').addEventListener('click', () => switchMode('advanced'));
$('guide-start').addEventListener('click', () => { stop(); for (let i = 0; i < 3 && !game.done; i++) advance(); $('vision').value = 'agent'; discoveries.memory = true; persist(); render(); $('playground').scrollIntoView({ block: 'start' }); });
$('focus').addEventListener('change', () => { reset({ ...game.config, focus: $('focus').value }); toast('Nova prioridade aplicada. Partida reiniciada no mesmo mapa.'); });
$('cooperate').addEventListener('change', () => { reset({ ...game.config, strategies: [$('cooperate').checked ? 'cooperative' : 'solo', 'solo'] }); toast('Estratégia alterada. Partida reiniciada no mesmo mapa.'); });
$('apply').addEventListener('click', () => { reset({ mode: 'advanced', seed: $('seed').value.trim() || '42', strategies: [$('strategy-a').value, $('strategy-b').value], radius: Number($('radius').value), failure: Number($('failure').value), focus: $('focus').value }); toast('Configuração aplicada. A comparação usará estes parâmetros.'); });
$('export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(exportRun(game), null, 2)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = `gold-miners-passo-${game.tick}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Partida exportada com configuração, métricas e ações por passo.');
});
$('compare').addEventListener('click', () => {
  stop(); render(); $('compare').disabled = true; text('compare', 'Comparando…');
  $('comparison').hidden = false; text('comparison', 'Executando seis partidas em segundo plano…');
  comparisonWorker = new Worker('./benchmark.js', { type: 'module' });
  comparisonWorker.postMessage(game.config);
  comparisonWorker.onmessage = ({ data }) => {
    $('comparison').replaceChildren();
    const table = document.createElement('table');
    table.innerHTML = '<thead><tr><th>Mapa</th><th>Cooperativa</th><th>Independente</th></tr></thead>';
    const body = document.createElement('tbody');
    for (const row of data.rows) {
      const tr = document.createElement('tr');
      for (const value of [row.seed, `${row.cooperative} entregas`, `${row.solo} entregas`]) { const td = document.createElement('td'); td.textContent = value; tr.append(td); }
      body.append(tr);
    }
    table.append(body); const summary = document.createElement('p');
    summary.textContent = `Total das 6 partidas: cooperativa ${data.totals.cooperative}, independente ${data.totals.solo}. Cada linha soma duas partidas com lados trocados. Três mapas não demonstram superioridade geral; este ensaio compara as políticas programadas, não linguagens.`;
    $('comparison').append(table, summary); $('compare').disabled = false; text('compare', 'Comparar estratégias');
    comparisonWorker.terminate(); comparisonWorker = null;
  };
  comparisonWorker.onerror = () => { text('comparison', 'Não foi possível concluir a comparação neste navegador. O jogo continua disponível.'); $('compare').disabled = false; text('compare', 'Comparar estratégias'); comparisonWorker?.terminate(); comparisonWorker = null; };
});
document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-answer]').forEach(b => b.classList.remove('selected')); button.classList.add('selected');
  text('quiz-feedback', button.dataset.answer === 'no' ? 'Isso! O agente decide com o que percebeu ou recebeu dos colegas. Sua memória também pode ficar desatualizada.' : 'Observe de novo: você vê a mina toda, mas o agente só conhece parte dela. Clique em “Ver sua memória” para descobrir a diferença.');
  if (button.dataset.answer === 'no') discoveries.explain = true;
  persist(); render();
}));
$('share').addEventListener('click', () => { stop(); render(); $('share-dialog').showModal(); });
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const input = $(button.dataset.copy);
  try { await navigator.clipboard.writeText(input.value); text('share-feedback', 'Link copiado. Você pode enviá-lo para quem quiser.'); }
  catch { input.focus(); input.select(); text('share-feedback', 'Selecione e copie o endereço acima pelo menu do navegador.'); }
}));
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; });
$('install').addEventListener('click', async () => { if (installPrompt) { await installPrompt.prompt(); installPrompt = null; } else $('install-dialog').showModal(); });
document.querySelectorAll('.dialog-close').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); persist(); render(); } });
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const offlineTimeout = setTimeout(() => text('offline-status', 'Modo online · offline ainda indisponível'), 20000);
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    clearTimeout(offlineTimeout);
    const status = () => text('offline-status', navigator.onLine ? '● Offline pronto neste navegador' : '● Você está jogando offline');
    status(); window.addEventListener('online', status); window.addEventListener('offline', status);
  }).catch(() => { clearTimeout(offlineTimeout); text('offline-status', 'Modo online · cache indisponível'); });
} else text('offline-status', 'Abra por HTTPS ou localhost para usar offline');
syncControls(); buildAgentTabs(); render();
