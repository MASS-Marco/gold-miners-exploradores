# Gold Miners Exploradores

Laboratório educativo independente em JavaScript, motor 0.2.1 de 10/10/2026, com documentação e publicação de fontes revisadas em 30/11/2026. Dois níveis com links diretos e partidas separadas, trilha introdutória, explicações de decisões, manual, roteiro de demonstração, análise de tecnologias e cache offline. Este laboratório não altera nem depende do projeto acadêmico JaCaMo.

## Compartilhar

- [Exploradores — primeiras descobertas](https://gold-miners-exploradores.tendervale5.chatgpt.site/?nivel=exploradores).
- [Laboratório — investigação de estratégias](https://gold-miners-exploradores.tendervale5.chatgpt.site/?nivel=laboratorio).
- [Manual](https://gold-miners-exploradores.tendervale5.chatgpt.site/manual.html) e [roteiro de demonstração](https://gold-miners-exploradores.tendervale5.chatgpt.site/apresentacao.html).

Acesso público autorizado pelo responsável pelo projeto. Os links não enviam dados das partidas. A eventual inclusão como adendo da disciplina será avaliada com o professor; o projeto JaCaMo permanece preservado.

## Executar localmente

Com Node.js 20 ou superior, no terminal desta pasta:

```text
npm start
```

Abra **http://127.0.0.1:4173**. Pare o servidor com Ctrl+C. Não é necessário instalar pacotes para jogar ou testar. A porta pode ser alterada pela variável `PORT`. Use HTTPS na hospedagem; não abra o HTML por `file://`.

- [Manual em HTML](dist/manual.html) e [fonte](docs/manual.md).
- [Análise de tecnologias](dist/analise.html) e [fonte](docs/analise.md).
- [Verificação das fontes em 30/11/2026](qa/VALIDACAO-2026-11-30.md).
- [Normas, antecipação e aprendizado: plano de evolução](docs/normas-e-aprendizado.md).

## Funcionalidades

- Exploradores: três agentes, 18 cristais, missão inicial de cinco entregas, prioridade e compartilhamento de informações.
- Laboratório: duas equipes de três agentes, 28 cristais, políticas independente/cooperativa, sementes, raio de visão, falhas e exportação JSON.
- Memória individual, explicação de decisão e diário de coletas/entregas/falhas.
- Comparação exploratória de seis partidas em Web Worker, com três mapas e troca de lados.
- Restauração de configuração e passo por reprodução determinística local.
- Manual e análise disponíveis offline depois do carregamento completo.

## Organização

| Caminho | Função |
|---|---|
| `dist/engine.js` | Ambiente, observação local, políticas, resolução simultânea e métricas |
| `dist/app.js` | Interface, canvas, controles, persistência e exportação |
| `dist/session.js` | Links por nível, migração e separação das partidas locais |
| `dist/benchmark.js` | Experimento em segundo plano |
| `dist/sw.js` | Cache dos arquivos estáticos da aplicação |
| `docs/` | Manual e análise em Markdown |
| `scripts/` | Servidor local e geração da documentação e ícones |
| `tests/` | Invariantes, regras de conflito e determinismo |
| `qa/` | Evidências e limites da verificação |
| `scripts/benchmark-cli.mjs` | Comparação reproduzível no terminal, com JSON |

## Verificar

```text
npm test
```

Para regenerar as páginas após editar os Markdown: `python scripts/build-docs.py`, em ambiente com `mistune` e `Pillow`. As páginas geradas já estão incluídas. O programa não precisa de Python para executar.

O cache possui versão em `dist/sw.js`. Ao publicar alterações nos arquivos, incremente essa versão. Uma atualização aguarda o fechamento das abas antigas para não misturar o motor de uma versão e a interface de outra.

## Escopo e próximos passos

Trata-se de um simulador educativo inspirado no domínio MAPC, com regras próprias documentadas no manual. Não é um porte integral do MAPC 2006, interpretador BDI completo ou comparação de desempenho de linguagens. Não há LLM, treinamento, backend de agentes ou código MASPY/Prolog/Lisp nesta versão.

A próxima implementação de pesquisa recomendada é Python/MASPY, com a mesma política e cenários exportados sob um contrato comum. O acesso público foi autorizado para compartilhar conhecimento com crianças, professor e colegas. A validação pedagógica e a compatibilidade com outros aparelhos continuam sendo etapas próprias; consultar o registro de verificação para o alcance dos testes realizados.

Código e elementos gráficos preparados especificamente para este laboratório, sem copiar os agentes ou artefatos do repositório JaCaMo. Referências técnicas estão na análise; origem conceitual: [MAPC 2006](https://multiagentcontest.org/2006/).

## Código publicado e vínculo com a disciplina

Repositório: https://github.com/MASS-Marco/gold-miners-exploradores

A versão acadêmica em JaCaMo está em https://github.com/MASS-Marco/gold-miners-jacamo. Ela já contém a competição e a integração Moise/NPL avaliadas em novembro. Os dois programas usam regras próprias e seus placares não medem o desempenho relativo das linguagens. Não há integração executável entre eles.

Para repetir no terminal a comparação didática de três mapas com troca de lados:

```text
node scripts/benchmark-cli.mjs pesquisa-2026 > comparacao.json
```

O comando usa o mesmo motor e a mesma composição de sementes do comparador da interface. O padrão usa visão 2 e falha 0,1, explicitados no JSON. O arquivo de saída é resultado local e não integra a campanha JaCaMo.

## Autoria e reutilização

Aplicativo idealizado e preparado por Marco Aurélio Santos de Souza, com apoio de IA na implementação e documentação. O projeto acadêmico relacionado é de Marco, Gustavo Cézar Gurgel Threiss e Vilson Moro. Os créditos de um projeto não são transferidos automaticamente ao outro. Consulte [NOTICE](NOTICE.md) e [LICENSE](LICENSE). Ainda não foi definida uma licença adicional de reutilização para este aplicativo.
