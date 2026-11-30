# Verificação de 30/11/2026

Motor 0.2.1, Node.js e Chrome local com perfil temporário.

- 20 testes existentes aprovados: determinismo, conservação, capacidade, percepção parcial, conflitos, sessões e cache.
- 13 grupos de verificação no navegador aprovados: passos, restauração, níveis, memória, configuração, exportação, comparação em Worker, funcionamento offline e larguras de 360, 390 e 768 pixels.
- Nenhuma exceção JavaScript não tratada.

A comparação em terminal foi acrescentada para reprodução dos mesmos três mapas e troca de lados. A equivalência com a interface foi conferida: cooperativa/independente 28/28, 27/28 e 30/26; total 85/82. Semente pesquisa-2026, visão 2, falha 10%, foco equilibrado. São seis partidas exploratórias, sem inferência de superioridade geral.

Limites: não foi executado treinamento de agentes, nem avaliação pedagógica com participantes. O teste local não comprova compatibilidade com todos os aparelhos. A edição hospedada não foi republicada nesta revisão das fontes para GitHub.
