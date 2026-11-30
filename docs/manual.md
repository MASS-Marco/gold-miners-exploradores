# Manual de exploração

Em Gold Miners · Exploradores, você organiza uma missão e acompanha robôs que escolhem suas próprias ações. Eles exploram a mina, encontram cristais e os levam até a base. O objetivo é entender **como um agente observa, decide e coopera**.

[Abrir Exploradores](./?nivel=exploradores) · [Abrir Laboratório](./?nivel=laboratorio) · [Análise técnica](./analise.html) · [Roteiro de demonstração](./apresentacao.html)

## Dois links para compartilhar

O botão **Compartilhar** oferece um link para cada nível. Eles abrem a mesma aplicação independente diretamente em Exploradores ou Laboratório. Cada nível conserva sua própria partida no navegador: experimentar o nível avançado não apaga a aventura infantil.

A aplicação foi preparada para acesso público sem cadastro. Um link não transmite sua partida nem seus dados de navegação: outra pessoa começa com o estado salvo no aparelho dela, quando houver. Para acompanhar as mesmas condições, use a mesma semente e configuração no Laboratório.

## Comece em cinco passos

1. Escolha **Exploradores**, o primeiro nível.
2. Clique em **Avançar 1 passo** três vezes. Cada robô toma uma decisão em cada passo.
3. Selecione Luma, Téo ou Bia. Leia o que sabe, o que quer e o plano escolhido.
4. Clique em **Ver sua memória**. As células escuras são desconhecidas para esse agente.
5. Clique em **Iniciar missão** ou **Continuar**. O primeiro desafio é entregar cinco cristais. Depois, tente buscar todos os 18.

A seção **Primeira visita?** oferece a trilha Observar, Cooperar e Explicar. O botão inicial avança três passos e abre a memória do agente. A trilha registra atividades realizadas localmente; ela não certifica aprendizagem. Use a pergunta no final da tela para conversar sobre o que o robô pode saber.

Você não dirige cada movimento com as setas. Seu papel é orientar a missão: definir prioridades, escolher a cooperação e analisar as decisões. Os agentes fazem o percurso segundo suas regras.

## Nível 1 Exploradores

Recomendado inicialmente para crianças a partir de cerca de oito anos, com acompanhamento de um adulto. A faixa é uma proposta de uso, ainda sem validação pedagógica.

**Explorar e coletar:** quando encontra um cristal conhecido e livre, o agente tenta buscá-lo. Se não conhece um alvo, explora a borda do mapa conhecido.

**Explorar primeiro:** o agente prioriza descobrir cerca de 55% das células antes de procurar cristais distantes. Se pisar em um cristal com a mochila vazia, ainda o coleta. Um agente carregado sempre tenta entregar.

**Compartilhar descobertas:** os colegas enviam suas observações ao quadro da equipe e escolhem alvos reservados por decisão. Desligada, cada agente usa sua própria memória. Mudar a prioridade ou a cooperação reinicia o mapa, para permitir comparar partidas desde o início.

### Três pequenas investigações

1. **O que ele sabe?** Pause, escolha um robô e tente prever a próxima ação. Depois avance um passo e confira a explicação.
2. **Conversar ajuda?** Faça uma partida compartilhando descobertas e outra sem compartilhar. Use o mesmo mapa e a mesma prioridade. A diferença aconteceu sempre ou só nessa tentativa?
3. **Quem vê mais?** Alterne entre “Mapa do observador” e “Memória do agente”. Explique por que você consegue ver um cristal que o robô ainda não conhece.

O jogo não usa punições, anúncios, compras ou rankings online. A missão pode ser pausada a qualquer momento. Recarregar a página restaura a última configuração e o passo salvo, quando o navegador permite armazenamento.

## Nível 2 Laboratório

Há duas equipes: **Jade** e **Coral**, com três agentes cada. Elas disputam 28 cristais. Cada cristal entregue vale um ponto para a equipe que o entregou.

| Controle | Como usar |
|---|---|
| Semente | Identifica o mapa. Repetir a mesma configuração reproduz a partida nesta versão |
| Estratégia independente | Memória individual e seleção do cristal conhecido mais próximo por caminho conhecido |
| Estratégia cooperativa | Memórias compartilhadas e reserva de alvos dentro da equipe |
| Raio de visão | Uma ou duas células em todas as direções, incluindo diagonais |
| Falhas | Sem falhas ou chance de 10% para cada ação não ociosa; uma falha preserva posição e carga |
| Aplicar e reiniciar | Confirma os campos e começa no passo zero |
| Comparar estratégias | Executa três mapas, duas partidas por mapa, invertendo as estratégias entre os lados |
| Exportar partida JSON | Baixa versão, regras, configuração, métricas e ações de cada passo já executado |

Os campos de experimento só entram em vigor em **Aplicar e reiniciar**. A comparação usa a configuração aplicada, mantém prioridade, raio e falhas, e contrapõe cooperativa versus independente. O ensaio roda em segundo plano e não altera a partida visível.

Cada linha da comparação soma duas partidas com lados trocados. As sementes são a semente escolhida e duas derivações, acrescentando `:1` e `:2`. A troca reduz a influência dos lados, mas três mapas não permitem afirmar superioridade geral. A tela compara duas políticas JavaScript deste protótipo; não compara JaCaMo, Python, Prolog ou Lisp.

## Regras desta mina

- O tabuleiro possui 15 × 11 células. Rochas são obstáculos; todos os pisos gerados pertencem a uma região conectada.
- A visão alcança uma vizinhança quadrada. Nesta simplificação, rochas não bloqueiam a visão das células atrás delas.
- Movimentos vão para cima, baixo, esquerda ou direita. Cada agente tenta uma única ação por passo: mover, coletar, entregar ou observar.
- Cada mochila carrega no máximo um cristal. Coletar e entregar exigem ações próprias. Pisar na base não entrega automaticamente.
- A base Jade é marcada com J e a Coral com C. Só a própria equipe pode entrar na sua base. Aliados podem ocupar a base ao mesmo tempo.
- Dois agentes não podem terminar o passo no mesmo piso comum. Movimentos são resolvidos juntos. Trocas diretas e ciclos de passagem são permitidos se todos desocuparem suas células.
- Conflitos pelo mesmo destino usam uma prioridade rotativa. O menor identificador não vence sempre.
- A reserva cooperativa é recalculada a cada passo; não é um contrato persistente nem uma organização Moise. A memória pode conter cristais já retirados por outros agentes.
- A partida termina quando todos os cristais forem entregues ou após 240 passos no primeiro nível e 360 no segundo.
- Os cristais não reaparecem. O total no mapa, nas mochilas e nas entregas permanece constante.

Essas são regras educativas próprias. A versão não reproduz integralmente o MAPC 2006: utiliza três agentes por equipe, bases simplificadas e não inclui o protocolo XML/TCP, marcas ou geração dinâmica de ouro.

## O que os indicadores significam

**Cristais entregues:** recursos efetivamente depositados. Carregar um cristal ainda não dá ponto.

**Mapa descoberto:** união das memórias de todos os agentes, inclusive adversários no nível 2. É um indicador do observador. Nenhum agente ganha acesso a essa união global; o painel individual mostra seu conhecimento efetivo.

**Eficácia:** total entregue dividido pelo total disponível. No nível 2 esse indicador é conjunto; o placar Jade × Coral mostra a divisão.

**Eficiência de ações:** entregas ÷ ações tentadas × 100. Inclui esperas, bloqueios e falhas. Não é medida de velocidade da linguagem ou do computador.

**Bloqueios:** movimentos impedidos por disputa de destino ou por ocupação. **Boletins compartilhados:** um envio de observação por agente cooperativo em cada passo; não são bytes ou pacotes reais de rede.

**Efetividade educativa:** não é calculada pelo jogo. Para avaliá-la, uma pessoa precisa explicar o conceito e aplicá-lo a uma situação nova, não apenas coletar mais cristais.

## Agentes inteligentes e superinteligência

Um agente percebe informações, segue objetivos e age em um ambiente. Vários agentes interagindo formam um sistema multiagente. Neste jogo, a explicação mostra memória, objetivo e plano escolhido, como introdução aos conceitos BDI.

Esses robôs seguem regras escritas por pessoas. Não usam LLM, não aprendem com partidas anteriores e não demonstram inteligência geral ou superinteligência. A lembrança de uma célula é atualização de memória, não treinamento de um modelo. “Eu quero” e “eu sei” são recursos didáticos para descrever estados do programa.

Para avançar na conversa: um sistema que vence este jogo conseguiria ensinar música, cuidar de uma floresta ou decidir o que é justo? Ser bom em uma tarefa não demonstra essas outras capacidades.

## Instalar e jogar offline

Abra o jogo e aguarde a indicação **Offline pronto neste navegador**. O aplicativo salva o jogo, o manual, a análise, os ícones e os scripts no cache. Depois do primeiro carregamento completo, esses arquivos podem ser usados sem internet.

No Chrome ou Edge, use **Instalar app** ou o menu do navegador. No iPhone/iPad, abra no Safari e procure **Compartilhar → Adicionar à Tela de Início**. A instalação depende das funções disponíveis no navegador. Em desenvolvimento local, use o servidor indicado no README; abrir `index.html` por duplo clique não oferece o ambiente necessário.

O cache pode ser removido pelo navegador ou pela limpeza de dados. Nesse caso, é preciso carregar o jogo online novamente. Navegadores integrados a equipamentos podem executar o jogo, mas não oferecer instalação como aplicativo; use o favorito ou atalho que o navegador disponibilizar. Verificações em um equipamento não equivalem a testes em todos os celulares.

## Roteiro de teste no aparelho

1. Com internet, abra o link de Exploradores. Confira se aparecem três agentes e a missão de cinco cristais.
2. Avance três passos, selecione um agente e abra sua memória. Leia o texto e confira se os botões podem ser tocados confortavelmente.
3. Abra o link de Laboratório. Confira seis agentes, os campos de experimento e o botão de comparação. Volte ao link infantil e verifique se sua aventura foi preservada.
4. Aguarde **Offline pronto neste navegador**. Se puder interromper temporariamente a conexão do aparelho, ative o modo avião, recarregue o jogo e abra o manual. Ao terminar, restaure a conexão.
5. Use **Instalar app** ou o menu do navegador, se essa função estiver disponível. Alguns navegadores integrados só oferecem favorito ou atalho. Verifique qual opção aparece; não confunda um atalho com instalação completa.
6. Registre o modelo, o navegador e o que funcionou ou ficou difícil. Descreva o passo em que ocorreu um problema. Não é necessário informar dados pessoais da criança.

Esse roteiro cobre uso e compatibilidade. Para avaliar aprendizagem, peça à pessoa que explique por que o agente tomou uma decisão e que preveja o que mudaria em outra situação.

## Privacidade

O código do jogo não solicita nome, idade, e-mail, câmera, microfone ou localização. Não possui analytics, chat, publicidade, API de IA ou envio de partidas. A configuração, o passo e o agente selecionado são guardados somente no armazenamento deste navegador, quando disponível. A exportação baixa um arquivo no seu dispositivo.

A hospedagem pode usar autenticação e registros técnicos próprios; isso é separado dos dados da partida. Como em qualquer aplicativo offline, arquivos já armazenados no aparelho podem permanecer após encerrar uma sessão da hospedagem. Use as opções do navegador para limpar os dados do site se desejar removê-los.

## Para professores e responsáveis

Uma sessão inicial pode ter 15 a 20 minutos: prever decisões, observar alguns passos, comparar uma condição e explicar o resultado. A meta de cinco cristais ajuda a começar; a conversa sobre o processo é a parte educativa principal.

Antes: “O robô sabe onde estão todos os cristais?” Depois: “Como ele descobre? O que muda quando outro robô conta algo? Essa informação pode estar velha?” Para transferência, proponha robôs buscando materiais em uma biblioteca ou organizando entregas.

Não colete informações pessoais de crianças neste protótipo. Estudos futuros de aprendizagem devem ser planejados com educadores e os procedimentos institucionais aplicáveis.

## Teclado e acessibilidade

Use Tab para percorrer controles e Enter ou Espaço para ativar botões. A seleção de agentes é feita pelos botões com nomes; não exige clicar em objetos pequenos no mapa. O diário e as explicações são textuais, equipes possuem nomes além de cores, e a animação só avança quando você inicia ou pede um passo.

O tabuleiro ainda é desenhado em canvas e não oferece navegação textual célula por célula. Uma equivalência completa para uso não visual é uma melhoria pendente. O manual pode ser impresso pelo navegador ou salvo como PDF.

[Voltar ao jogo](./index.html)
