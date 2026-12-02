# Radar Saúde (Lovable) — inventário funcional para reescrita

Fonte: projeto Lovable `42b3e793-ab43-44da-9851-3a3f8b79e0bb`, commit `7ce10458d72060f08399dd70906adcb63470b857`.
Cópia de referência do código em `referencia/lovable/` (mesmos caminhos relativos). Senhas de demonstração e código de convite foram trocados por `[REMOVIDO]` na cópia.

Este documento descreve **o que o app faz hoje**, para guiar a reescrita em outra stack. Textos entre aspas são literais (copiados do código).

---

## 1. Visão geral

- Nome: **Radar Saúde** · bandeira (rede) **Farmácia Super Popular** · loja **Unidade Demonstração** · endereço "Rua Exemplo, 100 · Cidade Exemplo/SP".
- Título do app (`APP_TITLE`): "Radar Saúde · Farmácia Super Popular". Cada página usa `"<Página> · Radar Saúde · Farmácia Super Popular"`.
- Meta description global: "Agende seu exame de tireoide na farmácia e acompanhe a evolução dos seus resultados."
- `lang="pt-BR"`. Fuso fixo: **America/Sao_Paulo** (todas as contas de "hoje" e "agora" são no horário de Brasília).
- Dois perfis (enum `app_role`): **paciente** e **farmaceutico**.
- O app é **uma loja só**: o código sempre pega "a primeira loja" (`select id from loja limit 1`). Nome/endereço/logo da loja na tela vêm de um arquivo fixo (`src/config/loja.ts`), não do banco.
- Exame de referência: **TSH** (tireoide). Só exames com `ativo = true` aparecem para o paciente.
- Faixa amarela fixa no topo de todas as telas: "Versão de teste — dados fictícios".

### Mapa de rotas

| URL | Tela | Quem acessa |
| --- | --- | --- |
| `/` | Entrar (paciente) | Público |
| `/criar-conta` | Criar minha conta | Público |
| `/inicio` | Início do paciente | Paciente logado |
| `/agendar` (`?exame=<id>` opcional) | Agendar exame (3 etapas) | Paciente logado |
| `/meus-resultados` | Meus resultados + comprovante | Paciente logado |
| `/farmaceutico/login` | Entrar como farmacêutico | Público |
| `/farmaceutico` | Agenda do dia | Farmacêutico |
| `/farmaceutico/pacientes` | Lista de pacientes | Farmacêutico |
| `/farmaceutico/pacientes/novo` | Novo paciente (balcão) | Farmacêutico |
| `/farmaceutico/pacientes/:id` | Ficha do paciente | Farmacêutico |
| `/farmaceutico/pacientes/:id/atendimentos/novo` (`?agendamento=<id>` opcional) | Registrar resultado | Farmacêutico |
| `/farmaceutico/pacientes/:id/atendimentos/:atendimentoId/editar` | Editar atendimento | Farmacêutico |
| `/farmaceutico/painel` | Painel (indicadores) | Farmacêutico |
| `/farmaceutico/divulgar` | Divulgar (link, QR, cartaz) | Farmacêutico |

Proteção de rota:
- Área do paciente: precisa estar logado **e** ter papel `paciente` em `user_roles`; senão redireciona para `/`.
- Área da farmácia: precisa ter papel `farmaceutico`; senão redireciona para `/farmaceutico/login`.
- Essas áreas não são renderizadas no servidor (`ssr: false`).
- 404 e tela de erro estão em inglês (padrão Lovable): "Page not found", "The page you're looking for doesn't exist or has been moved.", "Go home"; "This page didn't load", "Something went wrong on our end. You can try refreshing or head back home.", "Try again".

---

## 2. Telas do paciente

### 2.1 Moldura de autenticação (`AuthShell`) — usada em `/`, `/criar-conta`, `/farmaceutico/login`
- Fundo em degradê vertical (secondary → background), coluna central de até 400px.
- Ícone do Radar (64px), título "Radar **Saúde**" (Saúde na cor `brand`), subtítulo (padrão: "Agende seus exames e acompanhe seus resultados"; no login da farmácia: "Área da farmácia").
- Selo arredondado com o logo da bandeira + nome da unidade ("Unidade Demonstração").
- Rodapé (exceto no login da farmácia): link "Sou farmacêutico · Entrar" → `/farmaceutico/login`.

### 2.2 `/` — Entrar (paciente)
- Card: título "Entrar na sua conta".
- Campos: **CPF** (máscara `000.000.000-00`, placeholder "000.000.000-00", teclado numérico, obrigatório); **Senha** (obrigatória).
- Botão "Entrar" (desabilitado enquanto envia).
- Login: o CPF vira um e-mail técnico `<11 dígitos>@paciente.radarsaude.app` e entra com e-mail+senha no Supabase Auth.
- Erro: "CPF ou senha inválidos".
- Sucesso → `/inicio`.
- Abaixo: "Primeiro acesso? **Criar minha conta**" (→ `/criar-conta`) e "Esqueceu a senha? Procure a farmácia." (não existe recuperação de senha).

### 2.3 `/criar-conta` — Criar minha conta
- Título do card: "Criar minha conta".
- Campos (todos obrigatórios):
  - "Nome completo"
  - "CPF" (máscara, placeholder "000.000.000-00")
  - "Data de nascimento" (date)
  - "Celular" (máscara `(00) 00000-0000`, placeholder igual)
  - "Senha (mín. 6 caracteres)"
  - "Código de cadastro da farmácia" (`autoCapitalize="characters"`)
- Botão "Criar conta". Rodapé: "Já tem conta? **Entrar**" → `/`.
- Validações na tela (nesta ordem, para no primeiro erro):
  1. nome com menos de 3 caracteres → "Informe seu nome completo."
  2. CPF inválido → "CPF inválido."
  3. celular sem exatamente 11 dígitos → "Celular inválido."
  4. senha < 6 → "A senha precisa ter pelo menos 6 caracteres."
  5. código vazio → "Informe o código de cadastro da farmácia."
- Validação no servidor (função `criarContaPaciente`, roda com chave de administrador):
  - Schema: nome 3–120 (trim), nascimento `AAAA-MM-DD`, senha 6–72, código até 60.
  - CPF inválido → "CPF inválido."; celular ≠ 11 dígitos → "Celular inválido."
  - **Código de convite**: compara `codigo.trim().toUpperCase()` com `loja.codigo_convite` (também trim+upper). Se a loja não tem código ou não confere → "Código de cadastro inválido. Peça o código na farmácia."
  - Procura paciente pelo CPF:
    - Já tem `user_id` → "Este CPF já tem conta. Entre com sua senha."
    - Existe (cadastrado no balcão) mas a data de nascimento é diferente → "A data de nascimento não confere com o cadastro da farmácia."
  - Cria o usuário no Auth (e-mail técnico do CPF, senha, e-mail já confirmado, `user_metadata.nome`).
    - Erro `weak_password` → "Essa senha é muito comum. Escolha outra."
    - Erro `email_exists` → "Este CPF já tem conta. Entre com sua senha."
  - **Vínculo**: se o paciente já existia (balcão), grava `user_id` e preenche o celular só se estava vazio (`existente.celular ?? celular`). Se não existia, cria o paciente na loja do código (nome, CPF, nascimento, celular, user_id; `cronico=false`).
  - Insere papel `paciente` em `user_roles`.
  - Se o vínculo ou o papel falhar, **apaga o usuário criado** (desfaz) e responde "Não foi possível criar a conta. Tente novamente."
  - Qualquer erro genérico → "Não foi possível criar a conta. Tente novamente."
- Depois do sucesso, a tela faz login automático. Se o login falhar: "Conta criada. Entre com seu CPF e senha." Se der certo → `/inicio`.

### 2.4 Layout da área do paciente
- Cabeçalho: logo da bandeira + nome da unidade; no computador também a marca "Radar Saúde"; botão "Sair" (limpa o cache, desloga, volta para `/`).
- Rodapé (só computador): "Farmácia Super Popular · Unidade Demonstração · Rua Exemplo, 100 · Cidade Exemplo/SP" e "Versão de teste — dados fictícios · por Radar Saúde".
- Barra inferior fixa (só celular): "Início", "Agendar", "Resultados" (ícones Home, CalendarPlus, ClipboardList); item ativo na cor `brand`.

### 2.5 `/inicio` — Início
Dados: nome do paciente (RLS limita ao próprio), agendamentos com `status='agendado'` e `data >= hoje` (ordenados por data e hora), exames ativos, 3 últimos resultados.
- Carregando: "Carregando…"
- Saudação: "Olá, <primeiro nome>" + "Agende seus exames e acompanhe seus resultados".
- **Celular**:
  - Botão grande em degradê: "Agendar exame" / "Escolha o exame, o dia e o horário" → `/agendar`.
  - "Próximo agendamento": só o primeiro. Vazio: "Você ainda não tem exames agendados."
  - "Exames disponíveis": carrossel horizontal (cartões de 80% da largura se houver mais de 1). Cada cartão: categoria, nome, selo de preparo, preço em R$, botão "Agendar" → `/agendar?exame=<id>`.
  - "Meus resultados" + link "Ver todos" → `/meus-resultados`; lista dos 3 últimos; vazio: "Seus resultados aparecem aqui depois do exame."; e o aviso RDC.
  - "Como funciona": 3 passos numerados: "Escolha exame e horário", "Faça o exame na farmácia", "Veja seus resultados aqui".
  - Rodapé: "por Radar Saúde · Rua Exemplo, 100 · Cidade Exemplo/SP".
- **Computador**: título + botão "Agendar exame"; os 3 passos em cartões (número grande azul); "Exames disponíveis" em linhas (categoria, nome, descrição, selo, preço, "Agendar"); duas colunas: "Próximos agendamentos" (todos) e "Meus resultados" (3 últimos + aviso RDC + link "Ver histórico completo").
- Cartão de agendamento: bloco com dia da semana curto (Dom/Seg/…/Sáb), dia e mês abreviado (jan…dez); "<Exame> · HH:mm"; "Unidade Demonstração · dd/mm/aaaa"; selo de status; e a orientação de preparo do exame num quadro cinza.
- Item de resultado: nome do exame, data (dd/mm/aaaa no horário de Brasília), valor com as casas decimais do exame + unidade (ex.: "2,90 mUI/L").

### 2.6 `/agendar` — Agendar exame (assistente de 3 etapas)
- Título "Agendar exame". Indicador de etapas: "1. Exame", "2. Dia e horário", "3. Confirmar" (barrinhas azuis até a etapa atual).
- Se veio `?exame=<id>`, começa na etapa 2.
- **Etapa 1 — "Qual exame?"**: lista dos exames ativos (categoria, nome, selo de preparo, preço). Clicar escolhe e avança.
- **Etapa 2 — "Escolha o dia e o horário · <exame>"**:
  - Dias: hoje + 14 dias seguintes (15 dias corridos), **tirando domingos**. Botões com dia curto e "dd/mm".
  - Dia pré-selecionado: o primeiro dia que ainda tem horário livre.
  - Horários: **08:00 a 17:30, de 30 em 30 min (20 horários)**. Mostra só os livres: tira os ocupados (função `horarios_ocupados`: status `agendado` ou `realizado`) e, se for hoje, só os horários **depois de agora**.
  - Carregando: "Carregando horários…"; sem horários: "Não há horários livres neste dia."
  - Botões "Voltar" e "Continuar" (desabilitado sem horário).
- **Etapa 3 — "Confirme seu agendamento"**: Exame, Data, Horário, Unidade ("Farmácia Super Popular · Unidade Demonstração"), Endereço, orientação de preparo. Botões "Voltar" e "Confirmar agendamento".
- Ao confirmar: insere `agendamento` (loja, paciente, exame, data, hora; status padrão `agendado`).
  - Conflito de horário (erro `23505`, índice único) → volta para a etapa 2, recarrega horários e mostra "Este horário acabou de ser reservado. Escolha outro."
  - Outro erro (inclusive o gatilho do banco recusando) → "Não foi possível agendar. Tente novamente."
- **Sucesso**: ícone de check, "Exame agendado!", "<Exame> · dd/mm/aaaa às HH:mm", "Unidade Demonstração · <endereço>", orientação de preparo, botão "Voltar ao início".
- O paciente **não consegue cancelar nem remarcar** pelo app.

### 2.7 `/meus-resultados`
- Título "Meus resultados", aviso RDC logo abaixo do título.
- Lista de todos os atendimentos do paciente (mais recente primeiro), cada um com botão "Ver comprovante".
- Vazio: "Seus resultados aparecem aqui depois do exame."

### 2.8 Comprovante — "Declaração de Serviço Farmacêutico" (paciente e farmacêutico)
- Abre em tela cheia sobre o app (`id="comprovante"`), largura de folha A4 (210mm).
- Botões (somem na impressão): "Imprimir / salvar PDF" (usa `window.print()`) e "Fechar".
- Estados: "Carregando…"; "Comprovante não encontrado."
- Conteúdo:
  - Cabeçalho: logo da bandeira; "Farmácia Super Popular · Unidade Demonstração"; endereço.
  - Título: "Declaração de Serviço Farmacêutico".
  - **Paciente**: Nome; CPF **mascarado** no formato `***.456.789-**` (mostra só os dígitos 4–9); Data de nascimento (dd/mm/aaaa).
  - **Serviço**: Serviço = "Exame de análises clínicas — triagem"; Exame; Resultado (valor + unidade); "Data e hora da realização" = "dd/mm/aaaa às HH:mm"; Observação (só se houver).
  - **Farmacêutico responsável**: Nome = "Farmacêutico Demo"; Registro = "CRF-SP 00000 (fictício)" (fixos no código, não vêm do banco).
  - Aviso RDC em destaque (negrito, centralizado, com borda).
  - Rodapé: "Versão de teste — dados fictícios · por Radar Saúde".
- Impressão: CSS de impressão esconde tudo e mostra só `#comprovante`; página A4, margem 12mm.

---

## 3. Telas do farmacêutico

### 3.1 `/farmaceutico/login`
- Subtítulo da moldura: "Área da farmácia". Card "Entrar como farmacêutico".
- Campos: "E-mail" (email), "Senha".
- Botão "Entrar". Link "Sou paciente · Entrar" → `/`.
- Se o login der certo mas o usuário **não** tem papel `farmaceutico`, desloga na hora. Qualquer falha mostra "E-mail ou senha inválidos".
- Sucesso → `/farmaceutico`.
- Não existe cadastro de farmacêutico pela tela (só via script de seed).

### 3.2 Layout da área da farmácia
- Computador: barra lateral fixa (240px) com a marca ("Radar Saúde" / "Área da farmácia") e menu: "Agenda" (CalendarDays), "Pacientes" (Users), "Painel" (LayoutDashboard), "Divulgar" (Megaphone), "Sair" (LogOut). Item ativo com fundo `sidebar-accent` e texto `brand`.
- Celular: cabeçalho com a marca + "Sair"; barra inferior com os 4 itens.
- Sair: limpa cache, desloga, vai para `/farmaceutico/login`.
- Menu e cabeçalho somem na impressão.

### 3.3 `/farmaceutico` — Agenda
- Título: "Agenda · <dia da semana por extenso>, dd/mm" (ex.: "Agenda · Quarta-feira, 02/12"; primeira letra maiúscula via CSS).
- Navegação: "<" (Dia anterior), "Hoje" (destacado quando o dia é hoje), ">" (Próximo dia), campo de data ("Escolher data"). Pode ir para qualquer dia, inclusive domingo.
- 3 contadores do dia: "Agendados" (status agendado), "Realizados", "Não compareceram".
- Grade com os 20 horários (08:00–17:30). Em cada horário, todos os agendamentos daquele dia/hora (inclusive cancelados, que aparecem riscados):
  - Nome do paciente (link para a ficha), "· <exame>", selo de status.
  - Se status = `agendado`: botões "Registrar resultado" (→ registrar com `?agendamento=<id>`), "Faltou", "Cancelar".
  - Se não há nenhum agendamento não cancelado no horário: "Livre".
- "Faltou" → status `nao_compareceu`, aviso "Marcado como não compareceu."
- "Cancelar" → confirmação: título "Cancelar este agendamento?", texto "O horário ficará livre para outro paciente.", botões "Voltar" e "Cancelar agendamento". Depois: status `cancelado`, aviso "Agendamento cancelado. Horário liberado."
- Erro ao mudar status: "Não foi possível atualizar."
- O farmacêutico **não cria agendamentos** pela tela (não há "agendar para o paciente").

### 3.4 `/farmaceutico/pacientes` — Pacientes
- Título "Pacientes" + botão "Novo paciente".
- Busca "Buscar por nome ou CPF": no nome, ignora acentos e maiúsculas (contém); no CPF, compara só os dígitos (contém). Filtragem feita na tela, sobre todos os pacientes.
- Lista ordenada por nome: nome; "CPF 000.000.000-00 · NN anos" (idade calculada no fuso de Brasília); selos "Crônico" (se crônico) e "Tem conta no app" / "Sem conta" (se tem `user_id`).
- Vazio: "Nenhum paciente encontrado."

### 3.5 `/farmaceutico/pacientes/novo` — Novo paciente (cadastro no balcão)
- Título "Novo paciente".
- Campos: "Nome completo" (obrigatório), "CPF" (máscara, obrigatório), "Data de nascimento" (não pode ser futura), "Celular (opcional)" (máscara), caixa "Paciente crônico".
- Validações: nome < 3 → "Informe o nome completo."; CPF inválido → "CPF inválido."; sem data ou data futura → "Informe a data de nascimento."; celular preenchido com menos de 10 dígitos → "Celular incompleto." (aqui aceita 10 ou 11 dígitos; na criação de conta exige 11).
- Salva CPF e celular só com dígitos; celular vazio vira `null`.
- CPF repetido (`23505`) → "Já existe um paciente com este CPF."; outro erro → "Não foi possível salvar."
- Sucesso: aviso "Paciente cadastrado." e vai para a ficha. Botões "Voltar" e "Cadastrar paciente".
- Esse paciente fica "Sem conta" até ele mesmo criar a conta no app (com o mesmo CPF e a mesma data de nascimento).

### 3.6 `/farmaceutico/pacientes/:id` — Ficha do paciente
- Cabeçalho: nome; "NN anos · (11) 98765-0001" ou "Sem telefone"; botão "Registrar exame"; selos Crônico / conta; aviso RDC.
- "Próximos agendamentos": status `agendado` e data ≥ hoje: "dd/mm/aaaa · HH:mm · <exame>" + selo. Vazio: "Nenhum agendamento futuro."
- **Gráfico de evolução** (um por exame que tenha resultados): título "Evolução · <exame> (<unidade>)"; gráfico de linha (Recharts), eixo X "dd/mm/aa", linha na cor `brand`, pontos de raio 4; dica "<valor> <unidade>".
- "Histórico": todos os atendimentos, mais recente primeiro: "<exame> · <valor> <unidade>"; "dd/mm/aaaa HH:mm · R$ 40,00"; observação; botões "Ver comprovante", "Editar", "Excluir". Vazio: "Nenhum exame registrado."
- Excluir: confirmação "Excluir este atendimento?" / "Esta ação não pode ser desfeita." / "Voltar" / "Excluir". Apaga o atendimento e, se ele veio de um agendamento, **volta o agendamento para `agendado`**. Avisos: "Atendimento excluído." / "Não foi possível excluir."
- Estados: "Carregando…", "Paciente não encontrado."

### 3.7 Registrar / editar resultado (`AtendimentoForm`)
- Títulos: "Registrar resultado" ou "Editar atendimento".
- Mostra "Paciente" + nome em negrito.
- Campos:
  - "Exame" (lista dos exames ativos + o exame atual, mesmo se inativo). **Travado** quando o registro vem de um agendamento.
  - "Data e hora" (datetime-local, máximo = agora).
  - Bloco destacado "Resultado (<unidade>)": campo grande com foco automático, aceita só dígitos e vírgula, placeholder "0" com as casas do exame (ex.: "0,00"); texto de ajuda "<n> casa(s) decimal(is) · entre <mín> e <máx>".
  - "Valor cobrado (R$)" (só dígitos e vírgula).
  - "Observação (opcional)" (até 500 caracteres, contador "N/500").
  - Aviso RDC.
- Valores iniciais (novo): exame do agendamento (ou o primeiro ativo); data/hora = a do agendamento, **mas nunca depois de agora** (se o agendamento é no futuro, usa agora); valor cobrado = `preco_padrao` do exame (ex.: "40,00").
- Valores iniciais (editar): os do atendimento.
- Validações: sem exame → "Escolha o exame."; resultado vazio/inválido → "Informe o resultado."; fora da faixa do exame → "O resultado deve estar entre <mín> e <máx> <unidade>." (ex.: "entre 0,01 e 100,00 mUI/L"); data vazia ou futura → "A data e hora não podem ser no futuro."; valor negativo/inválido → "Informe um valor igual ou maior que zero."
- Conversão: tira pontos, troca vírgula por ponto; o resultado é arredondado para as casas decimais do exame. Data/hora digitada é tratada como horário de Brasília (`-03:00`).
- Salvar (novo): insere atendimento (paciente, loja, agendamento ou nulo, `farmaceutico_id` = usuário logado) e, se veio de agendamento, muda o agendamento para `realizado`. Aviso "Resultado registrado."
- Salvar (editar): atualiza exame, resultado, data/hora, valor e observação. Aviso "Atendimento atualizado."
- Erro: "Não foi possível salvar. Tente novamente."
- Botões: "Voltar" e "Salvar resultado" / "Salvar alterações".
- Depois de salvar: se veio da agenda (`?agendamento`) volta para a Agenda; senão, para a ficha.
- Também é possível registrar resultado **sem agendamento** (paciente de balcão) pelo botão "Registrar exame" da ficha.

### 3.8 `/farmaceutico/painel` — Painel
- Título "Painel". Filtros: "Hoje", "7 dias", "30 dias" (padrão), "Mês atual".
- Período: Hoje = hoje; 7 dias = hoje−6 até hoje; 30 dias = hoje−29 até hoje; Mês atual = dia 01 do mês até hoje.
- Dados: atendimentos com `realizado_em` entre `de 00:00:00-03:00` e `hoje 23:59:59-03:00`; agendamentos com `data` entre `de` e `hoje`.
- Cartões (mostra "…" carregando):
  - "Exames realizados" = número de atendimentos.
  - "Faturamento" = soma de `valor_cobrado` (R$).
  - "Ticket médio" = faturamento ÷ exames (R$ 0,00 se zero).
  - "Pacientes atendidos" = pacientes distintos nos atendimentos.
  - "Agendamentos" = agendamentos do período que **não** estão cancelados.
  - "Comparecimento" = dos agendamentos não cancelados **já passados** (data antes de hoje, ou hoje com hora ≤ agora), % com status `realizado`, arredondado; "—" se nenhum.
- Gráfico de barras (Recharts, cor `brand`, cantos superiores arredondados): "Exames realizados por dia" (Hoje e 7 dias; rótulo "dd/mm") ou "Exames realizados por semana" (30 dias e Mês atual; blocos de 7 dias contados a partir do início do período; rótulo = 1º dia do bloco; dica "Semana de dd/mm"). Eixo Y só inteiros; dica "Exames".

### 3.9 `/farmaceutico/divulgar` — Divulgar
- Título "Divulgar".
- "Link do app": endereço do site + "/" (ex.: `https://…/`); botão "Copiar link" → aviso "Link copiado."
- "Texto para WhatsApp e Instagram": `Agora você pode agendar seus exames aqui na Farmácia Super Popular pelo celular: <link> Código de cadastro: <código>` (a parte do código só aparece se a loja tiver código). Botão "Copiar texto" → "Texto copiado."
- Botões "Imprimir cartaz" (`window.print()`) e "Baixar QR Code" (arquivo `qrcode-radar-saude.png`).
- **QR Code**: biblioteca `qrcode`, `toDataURL(link, { width: 1024, margin: 2, color: { dark: "#061938", light: "#FFFFFF" } })`.
- **Cartaz** (`id="cartaz"`, é o que sai na impressão, A4, margem 12mm): logo da bandeira; "Unidade Demonstração"; "Agende seus exames pelo celular"; "Aponte a câmera para o código"; QR (alt "QR Code do link de agendamento"); lista de exames ativos (nome, selo de preparo, preço); link; "Código de cadastro: <código>" (se houver); "por Radar Saúde" (com a marca).
- Observação: o código de convite é lido pela tela da farmácia direto da tabela `loja` (qualquer usuário autenticado pode ler `loja` pela RLS, inclusive pacientes).

---

## 4. Regras de negócio (resumo consolidado)

### Agendamento
- Dias: hoje até hoje+14, segunda a sábado (domingo nunca).
- Horários: 08:00–17:30, a cada 30 min (20 por dia), **1 paciente por horário por loja** (qualquer exame).
- Ocupado para o paciente = existe agendamento `agendado` ou `realizado` no horário. `nao_compareceu` e `cancelado` liberam o horário.
- Índice único no banco: `(loja_id, data, hora)` **só quando `status = 'agendado'`**.
- Gatilho do banco `validar_agendamento_paciente` (antes de inserir; não vale para farmacêutico nem para chamadas sem usuário, como o seed): recusa com "Horário indisponível" se data+hora ≤ agora (Brasília), data > hoje+14, domingo, hora fora de 08:00–17:30, minuto diferente de 00/30 ou segundos ≠ 0; recusa com "Exame indisponível" se o exame não estiver ativo.
- RLS: o paciente só insere agendamento para si mesmo e com status `agendado`; só lê os próprios.
- Status: `agendado` → `realizado` (ao registrar resultado), `nao_compareceu` ("Faltou"), `cancelado` ("Cancelar"). Excluir o atendimento volta para `agendado`.

### CPF e celular
- CPF: 11 dígitos, rejeita todos iguais, valida os 2 dígitos verificadores (algoritmo padrão: pesos 10..2 e 11..2, `((soma*10) % 11) % 10`). Banco guarda só dígitos (`check cpf ~ '^[0-9]{11}$'`) e é **único**.
- Máscara CPF: `000.000.000-00`. Máscara celular: `(00) 00000-0000` (até 11 dígitos).
- Celular: obrigatório com 11 dígitos na criação de conta; opcional com mínimo 10 no balcão.
- Exibição de CPF no comprovante: `***.XXX.XXX-**`.

### Conta do paciente
- Login por CPF + senha (e-mail técnico `<cpf>@paciente.radarsaude.app`, nunca exibido).
- Criação exige o **código de convite da loja** (comparação sem diferença de maiúsculas/espaços).
- Se o CPF já foi cadastrado no balcão, a conta se liga a esse cadastro desde que a data de nascimento confira.
- Senha 6–72 caracteres; Supabase pode recusar senha fraca.
- Sem recuperação de senha ("Procure a farmácia").

### Resultado (atendimento)
- Resultado obrigatório, dentro de `faixa_min`–`faixa_max` do exame, arredondado em `casas_decimais`.
- Data/hora não pode ser futura. Valor cobrado ≥ 0 (padrão = preço do exame). Observação até 500 caracteres (também no banco).
- Um agendamento só pode ter um atendimento (`agendamento_id` único).
- Números exibidos no padrão brasileiro (vírgula decimal); moeda `R$ 40,00`.

### Frase RDC (aviso obrigatório)
"ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA."
Aparece: Início do paciente (junto dos resultados), Meus resultados, comprovante, ficha do paciente e formulário de resultado.

### Faixa de teste
- Faixa fixa no topo (altura 28px, fundo `warning-bg`, texto `warning-fg`, ícone de alerta): "Versão de teste — dados fictícios".
- Repetida em rodapés: "Versão de teste — dados fictícios · por Radar Saúde".

### Selos
- Status: "Agendado" (azul claro), "Realizado" (cinza, com ícone de check), "Não compareceu" (amarelo), "Cancelado" (cinza claro, riscado).
- Paciente: "Crônico" (amarelo), "Tem conta no app" (azul claro), "Sem conta" (cinza).

---

## 5. Modelo de dados (PostgreSQL / Supabase)

Enums:
- `app_role`: `farmaceutico`, `paciente`.
- `agendamento_status`: `agendado`, `realizado`, `nao_compareceu`, `cancelado`.

Todas as PKs são `uuid default gen_random_uuid()`.

| Tabela | Colunas |
| --- | --- |
| `user_roles` | `user_id uuid not null → auth.users(id) on delete cascade`, `role app_role not null`, `unique(user_id, role)` |
| `bandeira` | `nome text not null`, `logo text` (caminho do arquivo) |
| `loja` | `bandeira_id uuid not null → bandeira`, `nome`, `endereco`, `cidade`, `uf` (todos `text not null`), `codigo_convite text` (adicionado na migration 0002) |
| `exame` | `nome text nn`, `categoria text nn`, `descricao text`, `unidade text nn`, `casas_decimais int nn default 0 check 0..4`, `faixa_min numeric nn`, `faixa_max numeric nn`, `preco_padrao numeric(10,2) nn default 0 check ≥0`, `selo_preparo text`, `orientacao text`, `ativo boolean nn default true` |
| `paciente` | `loja_id → loja nn`, `nome text nn`, `cpf text nn unique check ^[0-9]{11}$`, `nascimento date nn`, `celular text`, `cronico boolean nn default false`, `user_id uuid unique` (sem FK declarada), `created_at timestamptz default now()` |
| `agendamento` | `loja_id → loja nn`, `paciente_id → paciente nn on delete cascade`, `exame_id → exame nn`, `data date nn`, `hora time nn`, `status agendamento_status nn default 'agendado'`, `created_at` |
| `atendimento` | `loja_id → loja nn`, `paciente_id → paciente nn on delete cascade`, `exame_id → exame nn`, `valor_resultado numeric nn`, `realizado_em timestamptz nn default now()`, `valor_cobrado numeric(10,2) nn default 0 check ≥0`, `observacao text check ≤500 chars`, `agendamento_id uuid unique → agendamento on delete set null`, `farmaceutico_id uuid` (sem FK), `created_at` |

Índice: `agendamento_horario_ativo_unico` único em `agendamento(loja_id, data, hora) where status = 'agendado'`.

Funções (todas `security definer`, `search_path = public`):
- `has_role(_user_id, _role) → boolean`.
- `meu_paciente_id() → uuid` (paciente do usuário logado).
- `horarios_ocupados(_loja, _de, _ate) → (data, hora)` — só status `agendado`/`realizado`; não revela quem agendou; liberada só para `authenticated`.
- `validar_agendamento_paciente()` — gatilho `agendamento_validar_paciente` (before insert).
- `recarregar_seed()` — só `service_role`.

RLS (todas as tabelas com RLS ligada):
- `user_roles`: cada um lê os próprios papéis.
- `bandeira`, `loja`, `exame`: qualquer autenticado lê; só farmacêutico escreve.
- `paciente`: farmacêutico faz tudo; paciente lê o próprio cadastro (`user_id = auth.uid()`).
- `agendamento`: farmacêutico faz tudo; paciente lê os próprios e insere para si com status `agendado`.
- `atendimento`: farmacêutico faz tudo; paciente lê os próprios.
- Não há separação por loja na RLS (qualquer farmacêutico vê tudo). Não há soft delete nem auditoria.

---

## 6. Dados de exemplo (seed) — sem segredos

Função `recarregar_seed()` (datas relativas ao "hoje" de Brasília) + script `scripts/recarregar-seed.ts`. Apaga atendimentos, agendamentos e pacientes e recria:
- 1 bandeira: "Farmácia Super Popular" (logo `src/assets/bandeiras/super-popular.png`).
- 1 loja: "Unidade Demonstração", "Rua Exemplo, 100", "Cidade Exemplo", "SP", com um código de convite fixo ([REMOVIDO] — formato `SUPER-XXXX`).
- 2 exames:
  - **TSH** · categoria "Tireoide" · "Mede o hormônio que mostra como a tireoide está funcionando." · `mUI/L` · 2 casas · faixa 0,01–100,00 · **R$ 40,00** · selo "Sem jejum" · orientação "Não é necessário jejum. Informe ao farmacêutico os medicamentos que você usa." · **ativo**.
  - **Glicemia capilar** · "Diabetes" · "Mede a quantidade de açúcar no sangue." · `mg/dL` · 0 casas · faixa 20–600 · R$ 10,00 · selo "Jejum de 8 horas" · orientação "Faça jejum de 8 horas antes do exame. Água é permitida." · **inativo**.
- 5 pacientes (CPFs fictícios válidos):
  - Maria Aparecida Souza · 12345678909 · 12/03/1968 · (11) 98765-0001 · crônica · **com conta**
  - Ana Beatriz Rocha · 98765432100 · 04/09/1985 · (11) 98765-0002 · **com conta**
  - Pedro Henrique Alves · 52998224725 · 20/11/1992 · (11) 98765-0003 · **com conta**
  - José Carlos Lima · 11144477735 · 25/07/1959 · (11) 98765-0004 · crônico · sem conta
  - Lúcia Ferreira · 39053344705 · 30/01/1974 · sem celular · sem conta
- Usuários (criados pelo script com senha de demonstração [REMOVIDO]): `farmaceutico@demo.com` ("Farmacêutico Demo", papel farmacêutico) e os 3 pacientes com conta (e-mail técnico do CPF, papel paciente). O script apaga contas que existam para os CPFs de José e Lúcia, para voltarem a "Sem conta".
- 15 agendamentos `realizado` com atendimento de TSH (valor cobrado R$ 40,00 cada), (dias atrás, hora, resultado):
  - Maria: 170 09:00 6,80 · 120 10:30 5,20 · 75 08:30 4,10 · 20 15:00 3,60 · **0 (hoje) 08:00 2,90**
  - José: 160 11:00 8,40 · 100 09:30 6,10 · 25 14:30 4,50 · 10 10:00 3,80
  - Ana: 140 16:00 1,85 · 28 13:30 2,10 · 5 09:00 1,95
  - Pedro: 90 17:00 2,40 · 15 11:30 2,70
  - Lúcia: 3 10:30 3,10
- 2 faltas (`nao_compareceu`): Pedro hoje−12 10:00; Lúcia hoje−40 14:00. 1 cancelado: Ana hoje−8 15:30.
- 7 agendados: **hoje** Ana 10:00, Pedro 11:30, José 14:00, Lúcia 16:00; **próximo dia útil** (amanhã, ou depois de amanhã se amanhã for domingo) Maria 08:30, Pedro 13:00, José 15:30.
- Observação: datas passadas podem cair em domingo (o seed não evita).

---

## 7. Identidade visual

- Fonte: **Inter** (Google Fonts, pesos 400/500/700). `line-height: 1.3`.
- Escala de texto: `h1` 2rem/500 · `h2` 1.5rem/700 · `h3` 1.25rem/500 · `body` 1rem · `body-sm` 0.875rem · `label` 0.75rem. Saudação no celular 22px bold; título da moldura 26px bold.
- Raio base `--radius: 0.5rem` (sm −4px, md −2px, lg = base, xl +4px, 2xl +8px…). Cartões (`card-surface`): fundo branco, borda 1px `border`, raio 8px, sombra `0 2px 4px -1px oklch(0.787 0.017 259.4 / 75%)`.
- Áreas de toque: botões/campos com altura mínima 44px (`min-h-11`); itens da barra inferior 56px.
- Cores (tema claro; hex aproximado convertido de oklch):

| Token | oklch | Hex aprox. | Uso |
| --- | --- | --- | --- |
| background | 0.988 0.002 247.8 | #FAFBFC | fundo |
| foreground | 0.219 0.066 259.4 | #061938 | texto (também cor do QR) |
| brand | 0.574 0.221 258.8 | #006FF7 | marca, links, ativo, gráficos, hover do primário |
| primary | 0.651 0.192 251.5 | #0091FF | botões primários |
| primary-disabled | 0.813 0.101 244.9 | #89C9FF | botão desabilitado |
| secondary / accent | 0.955 0.023 246.0 | #E4F2FF | botões secundários, selos (texto em `brand`) |
| highlight | 0.906 0.048 246.4 | #C7E4FF | hover secundário, anel de foco |
| muted | 0.963 0.005 247.9 | #F0F3F6 | caixas de aviso |
| muted-foreground | 0.483 0.046 261.3 | #505F79 | texto secundário |
| subtle-foreground | 0.745 0.021 260.2 | #A5ADBA | "Livre", contador |
| destructive | 0.676 0.216 37.9 | #FF5511 | excluir/cancelar, erros de login |
| warning-bg | 0.936 0.065 83.6 | #FFE7B9 | faixa de teste, erros de formulário, "Crônico", "Não compareceu" |
| warning-fg | 0.539 0.111 80.9 | #8F6601 | texto sobre warning-bg |
| border / input | 0.828 0.014 258.3 | #C1C7D0 | bordas |

- Existe um tema escuro (`.dark`) com valores padrão do shadcn, mas nada no app liga o modo escuro.
- Erros de formulário da área da farmácia e do agendamento: caixa `warning-bg`/`warning-fg`. Erros nas telas de entrar/criar conta: texto `destructive`.
- **Logo/marca**:
  - Ícone Radar Saúde (`src/assets/marca/radar-saude-icone.svg`): quadrado 64×64 com cantos de 16, fundo `#006FF7`, arcos de radar e linha de batimento em branco, ponto branco. Usado na moldura de login (64px), na lateral da farmácia (24px), no cabeçalho do paciente no computador e no cartaz (16px).
  - Marca em texto: "Radar" em `foreground` + "Saúde" em `brand`, negrito.
  - Logo da bandeira (PNG) no cabeçalho do paciente, na moldura de login (selo), no comprovante e no cartaz.
  - Assinatura "por Radar Saúde".
- Ícones: `lucide-react`.

---

## 8. Bibliotecas

- Gráficos: **recharts** 2.15 (LineChart na ficha; BarChart no painel). Cores via variáveis CSS (`var(--brand)`, `var(--border)`, `var(--muted-foreground)`).
- QR Code: **qrcode** 1.5 (`QRCode.toDataURL`).
- Formulários: **estado controlado com `useState`** e validação manual; `react-hook-form`/`@hookform/resolvers` estão instalados mas não são usados nas telas. **zod** só na função de servidor de criação de conta.
- Avisos (toasts): **sonner**. Diálogos de confirmação: shadcn `AlertDialog` (Radix).
- Dados: **@tanstack/react-query**; roteamento/SSR: **TanStack Start / TanStack Router** (rotas por arquivo); estilo: **Tailwind CSS v4** + `tw-animate-css`; componentes base **shadcn/ui** (Radix).
- Datas: funções próprias em `src/lib/formato.ts` (`Intl.DateTimeFormat` com fuso `America/Sao_Paulo`); `date-fns` e `react-day-picker` instalados mas não usados nas telas.
- Impressão/PDF: `window.print()` + CSS `@media print`.
- Testes: vitest + Testing Library (`src/test/app-routing.test.tsx`, não copiado).

---

## 9. O que é específico de Lovable / Supabase (trocar na reescrita)

- **Supabase Auth**: login por e-mail+senha (`signInWithPassword`), `auth.users`, `auth.uid()`, `admin.createUser/deleteUser/listUsers`, `onAuthStateChange` no layout raiz, códigos de erro `weak_password` e `email_exists`. Truque do e-mail técnico do CPF.
- **Supabase PostgREST** chamado direto do navegador (`supabase.from(...)`, `supabase.rpc(...)`, selects aninhados `exame:exame_id(...)`) — a segurança depende **inteiramente da RLS**. Numa API própria, essas regras precisam virar checagens no backend.
- **RLS, papéis `authenticated`/`anon`/`service_role`, funções `security definer`** e `has_role`/`meu_paciente_id`.
- **Chave de serviço** (`SUPABASE_SERVICE_ROLE_KEY`) usada no servidor (`client.server.ts`) para criar conta e no script de seed.
- **Funções de servidor do TanStack Start** (`createServerFn` / `useServerFn`) para `criarContaPaciente`.
- **Drizzle** só como pasta de migrations SQL geridas pelo Lovable (`drizzle/schema.ts` vazio, snapshots vazios).
- Arquivos de integração não copiados: `src/integrations/supabase/{client.ts, client.server.ts, auth-attacher.ts, auth-middleware.ts, cron-auth.ts, previewAuthStorage.ts}`, `supabase/config.toml`, `.env`.
- Telemetria Lovable: `src/lib/lovable-error-reporting.ts`, `error-capture.ts`, `error-page.ts` (páginas de erro em inglês), `twitter:site = @Lovable`, `@lovable.dev/vite-tanstack-config`.
- `routeTree.gen.ts` gerado automaticamente; `AGENTS.md` com regras do Lovable.
- Seed via `recarregar_seed()` + script Bun com `@supabase/supabase-js`.

---

## 10. Pontos de atenção para a reescrita

- Código de convite visível para qualquer usuário autenticado (RLS de `loja`). Considerar restringir.
- `user_id` do paciente e `farmaceutico_id` sem chave estrangeira.
- Excluir atendimento volta o agendamento para `agendado` sem tratar conflito com o índice único (erro ignorado).
- Nada separa dados por loja; tudo assume loja única.
- Dados da loja exibidos vêm de arquivo fixo, não do banco (podem divergir).
- O "Comparecimento" conta como "passado" qualquer agendamento de hoje com hora ≤ agora.
- Sem recuperação de senha, sem cancelamento pelo paciente, sem agendamento pelo farmacêutico, sem cadastro de exames pela tela (só via banco).
- Domingo: a Agenda da farmácia deixa navegar e mostra a grade, mas o paciente não agenda.

---

## 11. Arquivos binários (não copiados)

- `src/assets/bandeiras/super-popular.png` — logo da bandeira.
- `public/favicon.ico` — ícone do site.
