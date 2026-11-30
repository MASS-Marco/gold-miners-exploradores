# Gold Miners em outras tecnologias

É possível desenvolver o domínio Gold Miners em Python/MASPY, Prolog, Lisp ou JavaScript. A melhor escolha depende da pergunta: estudar raciocínio e organização de agentes, executar experimentos ou oferecer uma experiência educativa no navegador. Nenhuma troca de linguagem demonstra, por si só, maior eficiência, eficácia ou efetividade.

**Recomendação:** manter o trabalho acadêmico em JaCaMo e evoluir este laboratório independente em duas frentes: PWA em JavaScript, com possível adoção de TypeScript ao crescer, e uma futura implementação BDI em Python/MASPY. Prolog pode entrar depois como uma política lógica comparável. Esta primeira versão executa somente JavaScript.

Análise preparada em **10 de outubro de 2026**. A faixa infantil sugerida é 8+ com mediação; sua adequação precisa ser avaliada com educadores e usuários.

## O que pode ser reaproveitado conceitualmente

O problema envolve agentes que percebem parte de um ambiente, exploram, coletam recursos, transportam uma unidade de cada vez e coordenam entregas. Esse domínio não pertence a uma linguagem. O próprio MAPC 2006 propôs comparar abordagens de lógica computacional e conectar agentes a um ambiente externo. Isso favorece implementações independentes sob um contrato comum de observações e ações. [Cenário e objetivos oficiais do MAPC](https://multiagentcontest.org/2006/).

Atualização de 30/11/2026: a base acadêmica JaCaMo já implementa duas equipes de quatro mineradores e integração Moise/NPL, com campanha publicada em 10/11. A descrição anterior desta análise, de outubro, antecedia essa implementação. O novo PWA é uma implementação educativa própria. Não é uma tradução automática do código, uma implementação completa do regulamento histórico ou um substituto da entrega da disciplina.

## Linguagem e plataforma são coisas diferentes

JaCaMo é uma plataforma que integra Jason, CArtAgO e Moise: programação dos agentes, ambiente e organização. O código envolve AgentSpeak e Java, além das especificações de configuração e organização. MASPY é um framework em Python; Prolog e Common Lisp são linguagens. Comparar só os nomes esconde o trabalho que cada plataforma já entrega. [Projeto JaCaMo](https://jacamo-lang.github.io/).

As avaliações de adequação na tabela são recomendações de arquitetura para este projeto, não resultados de um benchmark.

| Opção | Onde se encaixa | O que exige neste projeto | Minha avaliação |
|---|---|---|---|
| JaCaMo | BDI, artefatos, papéis, missões e normas | Interface web e instrumentação específica; manter o recorte da disciplina | Referência forte para estudar organização de SMA |
| Python + MASPY | Agentes BDI e experimentos no ecossistema Python | Reconstruir ambiente, protocolo e organização equivalente; interface web separada | Primeira alternativa para uma segunda implementação de pesquisa |
| SWI-Prolog | Regras, inferência, restrições e explicação das decisões | Implementar ciclo de percepção/ação, memória, mensagens e coordenação | Excelente candidato a módulo de política lógica |
| Common Lisp + SBCL | Raciocínio simbólico, linguagens específicas de domínio e experimentação interativa | Construir as abstrações de agentes e a integração com o navegador | Interessante se a pergunta científica envolver arquitetura simbólica |
| JavaScript / TypeScript | Jogo, visualização, interação e distribuição como PWA | Programar explicitamente políticas, regras e indicadores | Melhor adequação operacional para esta primeira experiência web |
| Python + Mesa | Simulação baseada em agentes, coleta de dados e varredura de parâmetros | Modelar deliberadamente BDI/normas, se necessários; não vêm de uma equivalência com JaCaMo | Alternativa para estudar comportamento coletivo e escalabilidade de simulações |

### MASPY

O MASPY relevante é o projeto **laca-is/MASPY**, distribuído como **maspy-ml**. Seu modelo inclui crenças, objetivos, planos e comunicação. A documentação consultada exige Python 3.12+ e registra possíveis mudanças de API, ausência de execução distribuída e desempenho ainda não medido. Esses limites impedem afirmar que seria mais rápido que JaCaMo. O interesse aqui é a proximidade com Python e a exploração de agentes BDI. [Repositório oficial](https://github.com/laca-is/MASPY).

### Prolog e Lisp

Prolog permitiria expressar, por exemplo, que um agente com carga deve voltar à base ou que uma missão só pode terminar após uma entrega confirmada. Essas regras não implementam sozinhas um SMA completo. O SWI-Prolog possui uma versão WebAssembly que executa no navegador; um futuro módulo lógico poderia, portanto, participar do PWA, sujeito a testes de tamanho, inicialização e compatibilidade. [Documentação oficial de SWI-Prolog no navegador](https://www.swi-prolog.org/pldoc/man?section=wasm-version).

Common Lisp pode implementar todo o sistema. O SBCL oferece compilação nativa, ambiente interativo, depurador e profiler. Isso o torna um candidato técnico viável, mas não prova superioridade neste jogo. A interface web e as abstrações de coordenação demandariam trabalho específico. [SBCL](https://sbcl.org/index.html).

### Mesa e o caminho web

Mesa separa modelagem, análise e visualização e oferece recursos para coletar dados e executar experimentos. Isso favorece estudos de populações de agentes, sem significar que o modelo BDI ou a organização Moise sejam reproduzidos automaticamente. [Visão geral oficial do Mesa](https://mesa.readthedocs.io/stable/overview.html).

O PWA atual usa JavaScript, HTML e CSS sem dependências de execução externas. A decisão reduz o preparo necessário para jogar e permite cache offline. TypeScript seria uma evolução para manter contratos de dados em uma base maior; seus tipos não garantem que a simulação ficará mais rápida.

## Eficiência, eficácia e efetividade

| Dimensão | Pergunta operacional | Medidas adequadas |
|---|---|---|
| Eficiência computacional | Quanto custa executar a mesma tarefa? | Tempo de decisão mediano e p95, CPU, pico de memória, mensagens e custo de hospedagem |
| Eficiência da estratégia | Quanto resultado obtenho por recurso empregado? | Entregas por 100 ações, deslocamentos e comunicação por entrega |
| Eficácia | A meta definida foi atingida? | Ouro entregue / disponível, pontuação, vitórias e conclusão dentro do limite |
| Efetividade no domínio simulado | O resultado se sustenta em condições relevantes? | Variação entre mapas, falhas, congestionamento e recuperação de missões |
| Efetividade educativa | A pessoa aprendeu e transfere o conhecimento? | Explicação antes/depois, novas tarefas de transferência, retenção e usabilidade |

O protótipo mede entregas, ações, bloqueios, cobertura e boletins. Não mede CPU comparativa entre linguagens, aprendizagem humana ou impacto real. Uma vitória em uma partida não basta para responder essas outras perguntas.

### Como comparar tecnologias com justiça

1. Publicar uma especificação única das regras. Exportar mapas e recursos como arquivos JSON idênticos: a mesma semente em geradores diferentes pode produzir mapas diferentes.
2. Fixar percepções, ações válidas, resolução de conflitos, comunicação, capacidade, orçamento e condições de término. Nenhuma política recebe o mapa global.
3. Primeiro portar **a mesma política** para isolar a implementação. Depois comparar políticas diferentes em um experimento separado. Não comparar o tutorial JaCaMo e este PWA como se suas regras fossem iguais.
4. Usar uma coleção variada de mapas, repetir execuções e trocar os lados. Um conjunto inicial de 30 ou mais mapas pode orientar um piloto; o tamanho definitivo depende da variabilidade e da precisão desejada.
5. Medir no mesmo hardware, registrar versões, aquecimento da JVM/JIT, concorrência, GUI e custo do transporte dos dados. Medir separadamente decisão e execução completa.
6. Reportar diferenças pareadas, dispersão, intervalos de confiança e falhas, além da média. Preservar configurações e registros completos.

A comparação integrada ao PWA roda apenas três mapas com lados trocados, seis partidas ao todo. É uma exploração didática, não uma campanha científica nem um teste de linguagens.

## Dois níveis com objetivos distintos

**Exploradores:** três robôs, uma equipe, missão inicial de cinco cristais, escolhas de prioridade, cooperação liga/desliga e explicações de percepção, objetivo e plano. A pessoa dirige a missão e observa decisões autônomas. O manual propõe prever, executar e explicar.

**Laboratório:** duas equipes de três agentes, estratégias independente/cooperativa, raio de visão configurável, falhas por ação, sementes, comparação com troca de lados e exportação JSON. As explicações relacionam memória, objetivos e planos aos conceitos BDI; o motor é uma máquina de regras didática, não um interpretador AgentSpeak nem uma implementação completa da semântica BDI.

“Superinteligência” pode aparecer numa discussão sobre limites e futuros da IA. Os robôs deste jogo não possuem inteligência geral, consciência, um LLM ou aprendizado automático. A introdução conceitual correta é **agentes inteligentes e sistemas multiagentes**.

## Arquitetura e separação

```text
Interface e manual no navegador
          |
          v
Motor educativo de regras e passos ----> registros e métricas
          |
          v
Observação local + memória -> política -> ação

Futuro: adaptadores para MASPY, Prolog ou Lisp
        sob o mesmo contrato e os mesmos cenários
```

O código novo está em uma pasta e repositório independentes. Não importa classes, planos AgentSpeak, artefatos ou configurações do trabalho JaCaMo. A relação é conceitual: o domínio de mineração e as perguntas de pesquisa.

No futuro, um serviço separado poderia receber observações e devolver ações de agentes MASPY. Isso acrescentaria servidor, transporte, gestão de versões e um modo online. O modo offline continuaria com políticas embarcadas. Prolog/WASM é uma alternativa a investigar para execução lógica local. Nenhum desses adaptadores está implementado nesta versão.

## Melhorias que valem investigar

| Etapa | Melhoria proposta | Evidência para decidir continuidade |
|---|---|---|
| Próxima | Avaliar o jogo e o manual com adultos mediadores e ajustar a faixa etária | Clareza das tarefas e compreensão de percepção parcial |
| Próxima | Porta MASPY da mesma política, com cenários JSON e contrato de ações | Equivalência de trajetórias e comparação de recursos consumidos |
| Seguinte | Estratégia de alocação por custo de rota, depois Contract Net | Ganho nas entregas versus custo de comunicação |
| Seguinte | Missões com prazo, reatribuição e entrega confirmada pelo ambiente | Recuperação sem duplicação ou perda de recursos |
| Seguinte | Repetição visual de partidas e edição de regras por blocos | Capacidade de prever e explicar novas situações |
| Pesquisa | Prolog para restrições, explicações e checagem de planos | Qualidade das decisões e sobrecarga medida |
| Pesquisa | Limite de comunicação, custo de energia e recursos de valores distintos | Robustez em cenários variados com regras comuns |
| Posterior | Aprendizado por reforço ou um tutor com LLM | Ganho mensurável sobre regras simples, custo e previsibilidade |

Uma pergunta promissora é: **“Quando compartilhar informações e redistribuir tarefas melhora a coleta sob visão parcial e falhas?”** Para a vertente educativa: **“Mostrar o que cada agente sabe melhora a compreensão de autonomia e cooperação?”** São propostas de investigação; originalidade científica e efeitos ainda precisam ser avaliados.

## Instalação e publicação

O aplicativo inclui manifesto, ícones e service worker. A instalação depende do navegador e de HTTPS ou localhost; o cache só funciona depois do primeiro carregamento completo. O manual e o roteiro de demonstração também integram o pacote offline. A edição 0.2 foi preparada para acesso público com links diretos para cada nível, autorizado pelo responsável pelo projeto. [Requisitos de instalação](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) e [funcionamento offline](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).

Navegadores podem remover caches. O suporte à instalação varia, especialmente em navegadores integrados a equipamentos. Testar um aparelho não comprova todos os cenários de instalação ou a adequação pedagógica. O material continua independente da entrega acadêmica em JaCaMo; sua eventual inclusão como adendo depende de avaliação com o professor.

[Voltar ao jogo](./index.html) · [Ler o manual](./manual.html)

## Atualização após a aula de agentes sensíveis a normas

O [plano de evolução](normas-e-aprendizado.md) distingue monitoramento, antecipação e aprendizado. O motor publicado continua sem antecipação normativa e sem treinamento. A revisão documental não altera as trajetórias do motor 0.2.1.
