# Especificação: Atenção Farmacêutica v1 — trazer o app do Lovable para o Golden Path

**Pasta da funcionalidade**: `specs/001-paridade-lovable`

**Criada em**: 2026-12-02

**Status**: Rascunho — aguardando aprovação da Paloma

**Pedido**: "Começar um novo projeto no Golden Path, o Atenção Farmacêutica, com base no projeto do Lovable (Radar Saúde). Depois vamos dar andamento às melhorias por aqui."

**Fontes**: `HANDOFF-GOLDEN-PATH.md` (Paloma, 02/12/2026) e o inventário do app do Lovable em [`referencia/LOVABLE.md`](../../referencia/LOVABLE.md) (commit `7ce1045`, última edição em 10/11/2026). Os textos exatos de cada tela (títulos, mensagens de erro, estados vazios) estão no inventário e valem como parte desta especificação.

## Objetivo desta funcionalidade

Ter, no padrão da Farmarcas, **o mesmo app que hoje funciona no Lovable** — mesmas telas, mesmas regras, mesmos textos, mesmo visual. Nada de novo entra agora: as melhorias (Pedido C e seguintes) vêm em especificações próprias, depois desta. Assim dá para comparar lado a lado e ter certeza de que nada se perdeu.

## Cenários de uso e testes *(obrigatório)*

### História 1 — Paciente cria a conta e agenda o exame (Prioridade: P1)

O paciente lê o QR Code na loja, cai na tela **Entrar**, cria a conta no primeiro acesso (com o código de cadastro da farmácia) e agenda o TSH escolhendo dia e horário.

**Por que esta prioridade**: é a porta de entrada do serviço; sem ela não há agendamento nem resultado.

**Teste independente**: com o banco recém-populado, criar uma conta nova e agendar um horário; o agendamento aparece em "Próximo agendamento" no Início.

**Cenários de aceite**:

1. **Dado** um CPF nunca cadastrado, **quando** o paciente preenche nome, CPF, nascimento, celular, senha e o código correto, **então** a conta é criada, ele entra direto e vê o Início.
2. **Dado** um CPF já cadastrado no balcão sem conta, **quando** o paciente cria a conta com a **mesma** data de nascimento, **então** a conta é ligada a esse cadastro; com data diferente, aparece "A data de nascimento não confere com o cadastro da farmácia."
3. **Dado** um código de cadastro errado, **quando** tenta criar a conta, **então** vê "Código de cadastro inválido. Peça o código na farmácia." e nenhuma conta é criada.
4. **Dado** um paciente logado, **quando** escolhe TSH → dia → horário → confirmar, **então** vê "Exame agendado!" com exame, data, hora, endereço e orientação de preparo.
5. **Dado** que outra pessoa reservou o mesmo horário segundos antes, **quando** o paciente confirma, **então** volta à escolha de horário com "Este horário acabou de ser reservado. Escolha outro."
6. **Dado** o paciente na tela de horários, **então** só vê dias de hoje até 14 dias à frente, sem domingos, e horários livres de 08:00 a 17:30, de 30 em 30 minutos (hoje: só os que ainda não passaram).

---

### História 2 — Farmacêutico atende e registra o resultado (Prioridade: P1)

O farmacêutico entra com e-mail e senha, vê a **agenda do dia**, registra o resultado do exame (o agendamento vira "Realizado") e o paciente passa a ver esse resultado.

**Por que esta prioridade**: fecha o ciclo do exame; é o valor principal para a loja e para o paciente.

**Teste independente**: com o seed, registrar o resultado de um agendamento de hoje e conferir que ele muda para "Realizado" e aparece em "Meus resultados" do paciente.

**Cenários de aceite**:

1. **Dado** agendamentos de hoje, **quando** o farmacêutico abre a Agenda, **então** vê a grade do dia com nome, exame e situação, e pode navegar para outros dias.
2. **Dado** um agendamento, **quando** registra o resultado dentro da faixa do exame, com data/hora não futura, **então** o atendimento é salvo, o agendamento vira "Realizado" e o paciente vê o resultado.
3. **Dado** um agendamento, **quando** marca "Faltou" ou "Cancelar" (com confirmação), **então** a situação muda; cancelar libera o horário.
4. **Dado** um atendimento registrado, **quando** o farmacêutico o exclui, **então** o agendamento volta a "Agendado".
5. **Dado** um resultado fora da faixa permitida, com mais casas decimais que o exame aceita, ou com data no futuro, **então** o sistema não salva e explica o motivo.

---

### História 3 — Paciente acompanha os resultados e imprime a declaração (Prioridade: P2)

O paciente vê a lista dos seus resultados e abre a **Declaração de Serviço Farmacêutico** de cada atendimento, que pode imprimir ou salvar em PDF.

**Teste independente**: entrar com um paciente do seed que tem resultados e abrir o comprovante de um deles.

**Cenários de aceite**:

1. **Dado** um paciente com resultados, **quando** abre "Meus resultados", **então** vê todos, do mais recente para o mais antigo, sem valor cobrado e sem gráfico, com a frase obrigatória da RDC 786.
2. **Dado** um resultado, **quando** clica em "Ver comprovante", **então** vê a declaração em formato A4 com CPF mascarado, dados do serviço, farmacêutico responsável e a frase da RDC, pronta para imprimir.
3. **Dado** o paciente A logado, **quando** tenta acessar dados do paciente B (pela tela ou chamando o sistema diretamente), **então** não recebe nada do paciente B.

---

### História 4 — Farmacêutico gerencia pacientes e fichas (Prioridade: P2)

O farmacêutico busca pacientes, cadastra paciente no balcão e abre a **ficha** com o histórico e o gráfico de evolução dos resultados.

**Teste independente**: cadastrar um paciente no balcão, registrar um resultado para ele e abrir a ficha; num paciente do seed com 3 ou mais resultados, o gráfico aparece.

**Cenários de aceite**:

1. **Dado** a lista de pacientes, **quando** busca por nome ou CPF, **então** a lista filtra.
2. **Dado** um CPF que já existe, **quando** tenta cadastrar no balcão, **então** vê "Já existe um paciente com este CPF."
3. **Dado** um paciente com resultados, **quando** abre a ficha, **então** vê dados, selos (ex.: crônico), histórico, gráfico de evolução e a frase da RDC.

---

### História 5 — Dono/gerente acompanha o painel e divulga o serviço (Prioridade: P3)

O gerente vê o **Painel** com os números do período e usa a tela **Divulgar** para pegar o link, o QR Code, o cartaz A4 e o texto para redes.

**Teste independente**: com o seed, abrir o Painel em "30 dias" e conferir os números contra os registros; baixar o QR Code e imprimir o cartaz.

**Cenários de aceite**:

1. **Dado** os filtros Hoje · 7 dias · 30 dias (padrão) · Mês atual, **quando** troca o filtro, **então** os cartões mostram: exames realizados, faturamento, ticket médio, pacientes atendidos, agendamentos (sem cancelados) e comparecimento (realizados ÷ agendamentos já passados, sem cancelados; "—" quando não há base).
2. **Dado** a tela Divulgar, **então** há o link do app, o QR Code que leva à tela Entrar, o cartaz A4 imprimível e um texto pronto para WhatsApp com o código de cadastro.

### Casos-limite

- Domingo: a agenda da farmácia mostra o dia, mas o paciente não consegue agendar.
- Horário de hoje que já passou não aparece para o paciente.
- Exame inativo (Glicemia capilar) não aparece para o paciente e não pode ser agendado.
- Paciente tentando agendar por fora da tela (horário inválido, passado, além de 14 dias, fora da grade): o sistema recusa.
- Excluir um atendimento cujo horário já foi ocupado por outro agendamento: o sistema não pode deixar dois agendamentos ativos no mesmo horário. (No Lovable esse erro era ignorado; aqui ele é tratado com mensagem clara.)
- Paciente sem agendamentos ou sem resultados: mensagens de estado vazio iguais às do Lovable.
- Tela do celular com 360 px de largura: nada rola para o lado.
- Página inexistente ou erro: mensagens **em português** (no Lovable estavam em inglês).

## Requisitos *(obrigatório)*

### Requisitos funcionais

**Acesso e contas**
- **FR-001**: O paciente entra com CPF e senha; o farmacêutico entra com e-mail e senha.
- **FR-002**: Criar conta exige nome (3+ letras), CPF válido, data de nascimento, celular com 11 dígitos, senha de 6 a 72 caracteres e o código de cadastro da farmácia (sem diferença entre maiúsculas/minúsculas e espaços).
- **FR-003**: Se o CPF já existe sem conta, a conta só é ligada quando a data de nascimento confere; se o CPF já tem conta, a criação é recusada. Se algo falhar no meio, nada fica criado pela metade.
- **FR-004**: Área do paciente só para paciente; área da farmácia só para farmacêutico. Quem não tem acesso volta para a tela de entrar correspondente.
- **FR-005**: O paciente só vê e só agenda para si mesmo — também quando alguém tenta acessar o sistema por fora da tela.
- **FR-006**: Não há recuperação de senha nesta versão ("Esqueceu a senha? Procure a farmácia.").

**Agendamento**
- **FR-007**: Paciente agenda em 3 passos (exame → dia e horário → confirmar), só exames ativos, de hoje até 14 dias, segunda a sábado, 08:00–17:30 de 30 em 30 minutos, só horários futuros.
- **FR-008**: Um horário da loja só pode ter um agendamento ativo; a garantia é do sistema, não só da tela.
- **FR-009**: O paciente vê os horários ocupados como indisponíveis sem saber quem os ocupou.
- **FR-010**: O paciente não cancela nem remarca pelo app nesta versão.

**Atendimento e resultado**
- **FR-011**: O farmacêutico vê a agenda por dia, marca "Faltou" ou "Cancelar" e registra o resultado a partir do agendamento ou direto pela ficha.
- **FR-012**: O resultado respeita a unidade, as casas decimais e a faixa do exame (só contra erro de digitação); data/hora não pode ser futura; valor cobrado ≥ 0, sugerido pelo preço do exame; observação até 500 caracteres.
- **FR-013**: Registrar resultado de um agendamento marca o agendamento como "Realizado"; excluir o atendimento volta o agendamento para "Agendado".
- **FR-014**: Sem interpretação clínica: nada de faixa de referência, "normal", "alto" ou "bom/ruim".

**Pacientes, painel e divulgação**
- **FR-015**: Lista e busca de pacientes, cadastro de balcão (celular opcional, marcação "Crônico") e ficha com histórico e gráfico de evolução.
- **FR-016**: Painel com filtros Hoje · 7 dias · 30 dias (padrão) · Mês atual e os 6 indicadores da História 5, mais o gráfico de exames por período.
- **FR-017**: Tela Divulgar com link, QR Code (leva à tela Entrar), cartaz A4 imprimível e texto para WhatsApp.

**Obrigações e identidade**
- **FR-018**: A frase da RDC 786 — "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA." — aparece em Meus resultados, Início, Registrar resultado, ficha e na Declaração.
- **FR-019**: Declaração de Serviço Farmacêutico imprimível (A4) por atendimento, com CPF mascarado.
- **FR-020**: Faixa "Versão de teste — dados fictícios" em todas as telas.
- **FR-021**: Mesmo visual do Lovable (identidade do CRM Radar, fonte Inter, logo da bandeira), pensado primeiro para celular, funcionando também no computador.
- **FR-022**: Datas `dd/mm/aaaa`, horas `HH:mm`, dinheiro `R$ 0,00`, sempre no horário de Brasília.

**Dados de demonstração**
- **FR-023**: Um comando recria os dados fictícios (loja demo, TSH ativo a R$ 40,00, Glicemia capilar inativa, 5 pacientes — 3 com conta —, 15 atendimentos nos últimos meses, faltas, cancelamento e agendamentos para hoje e o próximo dia útil), com datas relativas ao dia em que roda.
- **FR-024**: Senhas e código de cadastro da demonstração são **novos** (os do Lovable foram expostos a convidados) e ficam fora do repositório.

### Entidades principais

- **Bandeira**: a rede (ex.: Farmácia Super Popular), com nome e logo.
- **Loja**: unidade da bandeira, com nome, endereço, cidade/UF e código de cadastro de pacientes.
- **Exame**: item do catálogo, com nome, categoria, descrição, unidade, casas decimais, faixa aceita, preço, selo e orientação de preparo, ativo ou não.
- **Paciente**: pessoa atendida pela loja, com nome, CPF, nascimento, celular, crônico ou não; pode ou não ter conta.
- **Agendamento**: paciente + exame + dia + horário na loja, com situação (agendado, realizado, não compareceu, cancelado).
- **Atendimento**: o exame feito, com resultado, data/hora, valor cobrado, observação e farmacêutico; pode vir de um agendamento.
- **Usuário**: quem entra no app, com o papel de paciente ou farmacêutico.

## Critérios de sucesso *(obrigatório)*

- **SC-001**: Os 10 itens de validação da v1 (Passo 5 do handoff) passam todos no ambiente novo.
- **SC-002**: Para cada tela do Lovable existe a tela equivalente, com os mesmos textos e regras (conferido contra `referencia/LOVABLE.md`).
- **SC-003**: Um paciente novo cria a conta e agenda o exame em menos de 3 minutos, pelo celular.
- **SC-004**: Duas tentativas simultâneas no mesmo horário resultam em exatamente 1 agendamento.
- **SC-005**: Nenhuma tentativa de um paciente obter dados de outro paciente funciona (testado também por fora da tela).
- **SC-006**: O app inteiro sobe no computador com um único comando e os números do Painel batem com os registros do seed.

## Premissas e decisões

- **Escopo**: paridade com o Lovable. Melhorias, Pedido C e itens da v2 (LGPD completa, multi-loja, lembretes, CRM Radar) ficam para especificações seguintes.
- **Dados**: só fictícios. Não há dados para migrar do Lovable; tudo é recriado pelo seed.
- **Uma loja** e dois perfis (paciente e farmacêutico), como no Lovable.
- **Correções pequenas inevitáveis** ao reescrever (mensagens de erro em português, conflito ao excluir atendimento, código de cadastro visível só para o farmacêutico) entram já nesta versão porque não mudam o que o produto faz.
- **Decisão**: o app segue a stack padrão do Golden Path — tela em React, serviço próprio em Node.js e banco PostgreSQL, tudo rodando em Docker. **Por quê**: é o padrão da Farmarcas; o Lovable usava serviços próprios dele que não existem aqui. Detalhes ficam no `plan.md`.
- **Decisão**: o login (que hoje depende do serviço do Lovable) passa a ser feito pelo próprio app. **Por quê**: o Golden Path ainda não tem um padrão de login; quando a empresa definir um (ex.: o provedor de identidade da Farmarcas), o app troca essa peça sem mudar as telas.
- **Decisão**: a publicação na AWS (homologação/produção) não faz parte desta etapa; aqui o objetivo é o app completo rodando localmente e no GitHub privado. **Por quê**: o Golden Path ainda não cobre publicação fora da máquina local, e as perguntas ao time de tecnologia (§11 do handoff) continuam abertas.
- O app no Lovable continua no ar até a Paloma pedir para desligar.
- [NEEDS CLARIFICATION: Nas telas, o nome do app continua **"Radar Saúde"** (como no Lovable) ou passa a ser **"Atenção Farmacêutica"**? Enquanto não houver resposta, mantenho "Radar Saúde" nas telas e "Atenção Farmacêutica" como nome do projeto.]
