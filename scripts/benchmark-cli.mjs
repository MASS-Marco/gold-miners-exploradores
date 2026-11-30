// Executa a mesma comparação didática do Worker, sem navegador.
import {createGame,step,metrics,VERSION} from '../dist/engine.js';
const seed=String(process.argv[2]??'pesquisa-2026').slice(0,40);
const config={mode:'advanced',seed,radius:2,failure:0.1,focus:'balanced'};
const rows=[],matches=[];
for(let map=0;map<3;map++){
 const mapSeed=map===0?seed:`${seed}:${map}`;
 const row={seed:mapSeed,cooperative:0,solo:0};
 for(const swap of [false,true]){
  const strategies=swap?['solo','cooperative']:['cooperative','solo'];
  const game=createGame({...config,seed:mapSeed,strategies});
  while(!game.done)step(game);
  const score=metrics(game).scores;
  row.cooperative+=score[swap?1:0];row.solo+=score[swap?0:1];
  matches.push({seed:mapSeed,strategies,ticks:game.tick,scores:score,endReason:game.endReason});
 }
 rows.push(row);
}
console.log(JSON.stringify({version:VERSION,config,scope:'Exploração didática de três mapas com troca de lados. Não integra a campanha JaCaMo.',rows,matches,totals:rows.reduce((a,r)=>({cooperative:a.cooperative+r.cooperative,solo:a.solo+r.solo}),{cooperative:0,solo:0})},null,2));
