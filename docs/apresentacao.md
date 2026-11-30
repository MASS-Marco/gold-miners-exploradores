# Roteiro de demonstração e discussão

Este laboratório educativo explora percepção parcial, decisões e cooperação no domínio Gold Miners. Foi desenvolvido em JavaScript como um complemento independente. O projeto acadêmico em JaCaMo permanece separado; qualquer uso deste material como curiosidade ou adendo será avaliado com o professor.

[Abrir Laboratório](./?nivel=laboratorio) · [Abrir Exploradores](./?nivel=exploradores) · [Manual](./manual.html) · [Análise de tecnologias](./analise.html)

## Uma demonstração de cinco minutos

| Tempo sugerido | Ação | Questão para observar |
|---|---|---|
| Primeiro minuto | Abrir Laboratório e avançar alguns passos | Que informação cada agente pode usar? |
| Segundo minuto | Selecionar um agente e abrir sua memória | Por que ver o mapa completo como observador não torna o agente onisciente? |
| Terceiro minuto | Comparar estratégia independente e cooperativa | Compartilhar informações e reservar alvos reduz trabalho repetido? |
| Quarto minuto | Aplicar falhas de 10% e iniciar uma nova partida | Como uma ação malsucedida altera a execução e a entrega? |
| Quinto minuto | Executar a comparação com lados trocados e exportar uma partida | O que estes dados permitem concluir e o que ainda precisa de um experimento maior? |

Para uma sessão nova, use Reiniciar. Os links preservam a última partida daquele nível no próprio navegador. Campos avançados só entram em vigor ao pressionar **Aplicar e reiniciar**. O botão **Comparar estratégias** usa a configuração aplicada e executa cooperativa versus independente em seis partidas.

## O que já pode ser demonstrado

- Agentes com memória limitada ao que perceberam ou receberam da própria equipe.
- Escolha de ações por regras e busca de caminhos no mapa conhecido.
- Cooperação por compartilhamento e reserva de alvos por passo.
- Resolução simultânea de movimentos, capacidade unitária e conservação dos recursos.
- Partidas reproduzíveis por configuração, semente e versão do simulador.
- Indicadores, rastros exportáveis e funcionamento offline após o cache inicial.
- Dois níveis de apresentação e uma trilha introdutória de atividades.

O painel usa memória, objetivo e plano como introdução aos conceitos BDI. O motor não é um interpretador AgentSpeak e não reproduz toda a semântica BDI ou Moise.

## Perguntas para o professor e os colegas

1. A explicação das decisões está conceitualmente adequada para introduzir autonomia e percepção parcial?
2. Que simplificações de ambiente mais afetam a comparação entre estratégias?
3. Que mecanismo de coordenação valeria comparar com a reserva simples: alocação por custo de rota, Contract Net ou outro?
4. Qual seria o menor experimento justo para uma implementação equivalente em MASPY?
5. Que papel uma organização explícita teria quando surgem falhas, prazos e redistribuição de missões?
6. Este material teria utilidade como demonstração complementar ao projeto da disciplina? Em caso positivo, com qual recorte?

Essas perguntas propõem uma conversa. Não pressupõem aprovação do material pelo professor nem contribuição científica inédita.

## Como interpretar os resultados

**Eficiência de ações:** entregas por cem ações tentadas. **Eficácia:** proporção de cristais efetivamente entregues. A pontuação é por equipe, enquanto o indicador global de eficácia reúne todas as entregas.

Os seis jogos da comparação são uma exploração didática com três mapas e troca de lados. Não estabelecem superioridade geral de uma estratégia e não comparam linguagens. Tempo de CPU, memória, escalabilidade e aprendizagem humana exigem avaliações específicas.

## Extensões em estudo

Uma próxima implementação de pesquisa pode usar MASPY para executar uma política equivalente, sob o mesmo contrato de percepções e ações. Prolog poderia contribuir com regras e restrições. Para investigar recuperação, seria possível acrescentar missões com prazo e confirmação explícita de entrega pelo ambiente.

Essas extensões ainda não estão implementadas. O código acadêmico JaCaMo não é importado ou modificado pelo PWA.

## Para compartilhar com uma criança

Use [Exploradores](./?nivel=exploradores), preferencialmente com mediação de um adulto. Comece pela trilha de três descobertas. Peça que a criança preveja uma ação e depois explique o resultado com suas palavras. A resposta certa de uma pergunta isolada ou uma trilha concluída não comprovam aprendizagem.

O jogo não exige cadastro, não oferece chat nem recolhe nomes ou idades. A adequação da faixa sugerida e a efetividade educativa ainda precisam de avaliação com pessoas.
