# Especificação: Experiência do paciente — agendar em destaque, resultado com referência e novos exames

**Pasta da funcionalidade**: `specs/002-experiencia-paciente`

**Criada em**: 2026-12-03

**Status**: Rascunho — aguardando aprovação da Paloma

**Pedido** (revisão com a gerente): "Cuidado especial com a experiência do usuário, com uma skill de UX e UI e uma tela mais atrativa nos elementos principais. Na visão do usuário: agendamento mais destacado; o 'big number' que mostra a ordem do processo de outra maneira e menos destacado; indicadores de referência do exame (ex.: TSH abaixo ou acima da referência); mais exames, como glicose e vitamina D. Depois evoluímos a visão do farmacêutico."

## Objetivo

Deixar a área do paciente mais atraente e mais fácil de usar: a ação principal (agendar) salta aos olhos, o passo a passo vira um apoio discreto, o resultado passa a ser entendido sem precisar de alguém explicando e o catálogo cresce para três exames. A área da farmácia fica como está nesta etapa.

## Cenários de uso e testes *(obrigatório)*

### História 1 — Agendar é a primeira coisa que o paciente vê (Prioridade: P1)

Ao entrar, o paciente encontra no topo do Início um bloco de destaque para agendar, com o próximo agendamento ao lado (ou o convite para marcar o primeiro).

**Por que esta prioridade**: agendar é o que gera o atendimento na loja; hoje o botão disputa atenção com os números grandes do passo a passo.

**Teste independente**: abrir o Início no celular (360 px) e no computador: a ação de agendar aparece na primeira tela, sem rolar, e é o elemento mais forte da tela.

**Cenários de aceite**:

1. **Dado** um paciente sem agendamento futuro, **quando** abre o Início, **então** vê no topo o bloco "Agendar exame" com um convite claro e, logo abaixo ou ao lado, os exames disponíveis com preço e preparo.
2. **Dado** um paciente com agendamento futuro, **quando** abre o Início, **então** o próximo agendamento aparece junto do bloco de destaque (dia, hora, exame e preparo) e o botão continua visível para marcar outro.
3. **Dado** o Início no celular, **então** o botão de agendar fica alcançável com o polegar e a barra inferior continua com "Agendar" destacado.

---

### História 2 — "Como funciona" discreto (Prioridade: P2)

Os três passos ("Escolha exame e horário", "Faça o exame na farmácia", "Veja seus resultados aqui") deixam de ser cartões com números grandes e viram uma faixa leve, com ícones pequenos, que aparece depois da ação principal.

**Teste independente**: no Início, os passos aparecem abaixo do bloco de agendar, em tamanho de texto normal, sem números em destaque.

**Cenários de aceite**:

1. **Dado** o Início no computador, **então** os passos ficam numa faixa única, em uma linha, com ícone e texto curto.
2. **Dado** o Início no celular, **então** os passos ocupam no máximo a altura de um cartão pequeno e não empurram os resultados para fora da tela.

---

### História 3 — Resultado com faixa de referência (Prioridade: P1)

Cada resultado mostra a faixa de referência do exame e se o valor está **abaixo**, **dentro** ou **acima** dela, com um marcador visual simples e a frase obrigatória da RDC 786 sempre por perto.

**Por que esta prioridade**: é o pedido que mais muda a utilidade do app para o paciente.

**Teste independente**: entrar com a Maria (seed) e ver em "Meus resultados" e no Início cada TSH com a faixa e a indicação correta.

**Cenários de aceite**:

1. **Dado** um TSH de 2,90 mUI/L e referência 0,40–4,50, **então** aparece "Dentro da referência" e o marcador fica dentro da faixa.
2. **Dado** um TSH de 6,80 mUI/L, **então** aparece "Acima da referência".
3. **Dado** um resultado abaixo do mínimo, **então** aparece "Abaixo da referência".
4. **Dado** qualquer resultado com indicação, **então** a frase "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA." e a orientação "Leve este resultado ao seu médico." aparecem na mesma tela.
5. **Dado** um exame sem referência cadastrada, **então** o resultado aparece como hoje, sem indicação.
6. **Dado** a Declaração de Serviço Farmacêutico, **então** ela também mostra a faixa de referência ao lado do resultado.

---

### História 4 — Mais exames: glicemia e vitamina D (Prioridade: P2)

O paciente pode agendar **TSH**, **Glicemia capilar** e **Vitamina D**, cada um com preço, preparo e referência próprios.

**Teste independente**: agendar cada um dos três exames; o farmacêutico registra um resultado de cada; o paciente vê os três com a indicação de referência.

**Cenários de aceite**:

1. **Dado** o catálogo, **quando** o paciente abre "Agendar exame", **então** vê os três exames ativos, com selo de preparo (ex.: "Jejum de 8 horas" na glicemia).
2. **Dado** um horário já ocupado por qualquer exame, **então** ele fica indisponível para todos (a loja faz um exame por vez, como hoje).
3. **Dado** a ficha do paciente na farmácia, **então** o gráfico de evolução continua aparecendo, um por exame.

---

### História 5 — Telas principais mais atraentes, com um guia de UX/UI (Prioridade: P2)

As telas do paciente (Entrar, Início, Agendar, Meus resultados) ganham acabamento visual mais caprichado nos elementos principais, seguindo um guia de UX/UI escrito para o projeto, que vale também para as próximas telas (inclusive as da farmácia, na próxima etapa).

**Teste independente**: revisar as quatro telas no celular e no computador contra o checklist do guia.

**Cenários de aceite**:

1. **Dado** o guia de UX/UI, **então** ele define hierarquia (uma ação principal por tela), cores e uso das cores de status, tipografia, espaçamentos, ícones, estados (carregando, vazio, erro), acessibilidade e linguagem dos textos, com um checklist.
2. **Dado** as quatro telas, **então** passam no checklist do guia, sem rolagem lateral em 360 px e com a faixa de versão de teste.

### Casos-limite

- Resultado exatamente igual ao limite da faixa: conta como "Dentro da referência".
- Exame cuja referência muda (ex.: o farmacêutico corrige o valor): a indicação usa a referência vigente do exame.
- Exame inativado depois de ter resultados: os resultados antigos continuam aparecendo com a referência dele.
- Agendamento feito pelo link de um exame inativo: recusado com "Exame indisponível.", como hoje.

## Requisitos *(obrigatório)*

### Requisitos funcionais

- **FR-001**: O Início do paciente abre com um bloco de destaque para agendar, que é o elemento visual mais forte da tela, no celular e no computador.
- **FR-002**: O próximo agendamento (ou o convite para o primeiro) aparece junto desse bloco.
- **FR-003**: Os três passos de "Como funciona" aparecem como faixa discreta, sem números grandes, depois do bloco de agendar.
- **FR-004**: Cada exame tem faixa de referência (mínimo e máximo) e um texto curto sobre a referência (ex.: "Adultos, em jejum"), separada da faixa aceita para digitação que já existe.
- **FR-005**: Onde o paciente vê um resultado (Início, Meus resultados, Declaração), aparecem a faixa de referência e a indicação "Abaixo da referência", "Dentro da referência" ou "Acima da referência", com um marcador visual e texto (a cor nunca é o único sinal).
- **FR-006**: A indicação nunca usa palavras de diagnóstico ("normal", "alterado", "bom", "ruim", "doença"); a frase da RDC 786 e "Leve este resultado ao seu médico." aparecem junto.
- **FR-007**: Catálogo com três exames ativos: TSH, Glicemia capilar e Vitamina D, com preço, preparo, unidade, casas decimais, faixa aceita e referência.
- **FR-008**: Os dados de demonstração incluem resultados de glicemia e vitamina D para alguns pacientes do seed, para a indicação aparecer nos três exames.
- **FR-009**: Existe um guia de UX/UI do projeto, em linguagem simples, com checklist, usado nesta entrega e nas próximas.
- **FR-010**: Nada muda nas regras de agendamento, de conta e da área da farmácia, além de mostrar os exames novos onde os exames já aparecem.

### Entidades principais

- **Exame** (alterada): ganha a **referência** — mínimo, máximo e uma nota curta de contexto.
- **Resultado** (sem mudança de dados): passa a ser exibido com a comparação contra a referência do seu exame.

## Critérios de sucesso *(obrigatório)*

- **SC-001**: No celular de 360 px, a ação de agendar aparece na primeira tela do Início, sem rolar.
- **SC-002**: Em teste com 5 pessoas, todas dizem corretamente se um resultado está abaixo, dentro ou acima da referência, olhando só a tela.
- **SC-003**: O paciente agenda qualquer um dos três exames em menos de 1 minuto a partir do Início.
- **SC-004**: As quatro telas do paciente passam no checklist do guia de UX/UI.

## Premissas e decisões

- **Mudança de premissa da v1**: a v1 dizia "sem faixas de referência". Esta spec passa a mostrar a referência por pedido da gerência, **sem interpretação clínica**: só a comparação numérica com a faixa, com a frase da RDC 786 e a orientação de levar o resultado ao médico.
- **Valores de referência iniciais (dados fictícios, a validar com farmacêutico ou laboratório)**:
  - TSH: 0,40 a 4,50 mUI/L (adultos).
  - Glicemia capilar: 70 a 99 mg/dL (adultos, em jejum de 8 horas).
  - Vitamina D (25-OH): 30 a 100 ng/mL (referência usual para quem tem fator de risco; para a população geral saudável a referência é a partir de 20 ng/mL).
- **Preços fictícios**: TSH R$ 40,00 (como hoje), Glicemia capilar R$ 10,00 (já cadastrado), Vitamina D R$ 60,00.
- **Uma referência por exame**, sem variar por sexo, idade ou gestação nesta versão (o app não guarda sexo do paciente).
- **Decisão**: o guia de UX/UI fica dentro da pasta do app (`docs/ux/`) e o arquivo de instruções do projeto passa a mandar o Claude seguir esse guia sempre que mexer em tela. **Por quê**: as regras do Golden Path não podem ser alteradas para atender um projeto, e o guia vale só para este app.
- **Decisão**: a identidade visual continua a do CRM Radar (cores, fonte Inter); o acabamento melhora dentro dela. **Por quê**: mantém a cara do produto e da empresa.
- Área da farmácia: fica para a próxima spec, que vai usar o mesmo guia de UX/UI.
- [NEEDS CLARIFICATION: Os valores de referência acima podem ficar como estão nesta versão de teste, ou você prefere validar com um farmacêutico antes de eu construir?]
- [NEEDS CLARIFICATION: Na Vitamina D, usamos a faixa 30 a 100 ng/mL (grupos de risco) ou a partir de 20 ng/mL (população geral)?]
