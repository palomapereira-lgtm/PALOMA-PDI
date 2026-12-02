# Tarefas: Atenção Farmacêutica v1 — paridade com o Lovable

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/api.md](contracts/api.md), [quickstart.md](quickstart.md)

**Testes**: pedidos pela spec (SC-004, SC-005) e pelas skills do Golden Path (TDD no service). Teste escrito antes do código e falhando primeiro.

**Formato**: `[ID] [P?] [História] Descrição` — `[P]` = pode rodar em paralelo (arquivos diferentes, sem dependência). Caminhos relativos a `atencao-farmaceutica/`. Textos de tela: copiar literalmente de `referencia/LOVABLE.md`.

---

## Fase 1: Preparação

- [x] T001 Copiar `templates/backend/node` do Golden Path para `backend/` e ajustar nome do pacote; remover o módulo de exemplo `users` em `backend/src/modules/users/`
- [x] T002 Copiar `frontend/react` do Golden Path para `frontend/`, converter para TypeScript (`tsconfig.json`, `src/main.tsx`) e atualizar para React 19 + Vite atual em `frontend/package.json`
- [x] T003 [P] Instalar na tela: react-router, tailwindcss 4 (+ plugin Vite), recharts, qrcode, lucide-react, clsx, tailwind-merge, @fontsource/inter, vitest em `frontend/package.json` (com `package-lock.json`)
- [x] T004 Criar `docker-compose.yml` (name `atencao-farmaceutica`; postgres/api/web; portas 5532/4100/3100 em `127.0.0.1`; healthchecks) a partir de `templates/docker/`
- [x] T005 [P] Criar `.env.example` com credenciais locais, portas e `SEED_SENHA_FARMACEUTICO`, `SEED_SENHA_PACIENTES`, `SEED_CODIGO_CADASTRO` vazios; conferir `.env` no `.gitignore`
- [x] T006 [P] Copiar ícone para `frontend/public/marca/radar-saude-icone.svg`; baixar o logo da bandeira do app publicado para `frontend/public/marca/super-popular.png` (se não der, marcador de texto — R12)
- [x] T007 Subir o ambiente vazio (`docker compose up -d --build --wait`) e confirmar os três serviços `healthy`

## Fase 2: Base (bloqueia todas as histórias)

- [x] T008 Modelar todas as tabelas e enums em `backend/prisma/schema.prisma` conforme `data-model.md`
- [x] T009 Gerar a migration inicial com `--create-only` e editar à mão: collation `pt_br`, índice único parcial de horário, uniques parciais de CPF/e-mail/agendamento, `CHECK`s, em `backend/prisma/migrations/<ts>_inicial/migration.sql`
- [x] T010 [P] Teste + implementação de CPF (validar, limpar, mascarar `***.456.789-**`) em `backend/src/shared/cpf.ts` e `cpf.test.ts`
- [x] T011 [P] Teste + implementação de tempo em Brasília (hoje, agora, dia da semana, somar dias) em `backend/src/shared/tempo.ts` e `tempo.test.ts`
- [x] T012 [P] Teste + implementação de hash de senha scrypt em `backend/src/shared/auth/senha.ts` e `senha.test.ts`
- [x] T013 Sessão (criar, ler pelo cookie, apagar, expirar) e middleware `exigirPapel('paciente'|'farmaceutico')` em `backend/src/shared/auth/sessao.ts` e `backend/src/shared/auth/exigir-papel.ts`
- [x] T014 [P] Limite de tentativas em memória em `backend/src/shared/auth/limite-tentativas.ts` (+ teste)
- [x] T015 [P] Exigir `Content-Type: application/json` em POST/PATCH/DELETE e cookie parser em `backend/src/app.ts`
- [x] T016 Módulo `auth` (entrar paciente, entrar farmacêutico, sair, eu) em `backend/src/modules/auth/` com teste de integração
- [x] T017 [P] Módulo `loja` (`GET /loja` público e `GET /farmacia/loja`) e `exames` em `backend/src/modules/loja/` e `backend/src/modules/exames/`
- [x] T018 Seed `npm run seed` com dados idênticos ao Lovable (§6 do inventário), datas relativas e segredos do `.env`, em `backend/src/seed/recarregar.ts`
- [x] T019 [P] Tokens visuais do CRM Radar, fonte Inter e CSS de impressão em `frontend/src/styles/globals.css`; `cn` em `frontend/src/lib/cn.ts`
- [x] T020 [P] Funções puras com teste: máscaras de CPF/celular, datas, hora, moeda, idade em `frontend/src/lib/formato.ts` e `formato.test.ts`
- [x] T021 [P] Cliente da API (fetch com cookie, erro padrão → mensagem) em `frontend/src/lib/api.ts`
- [x] T022 [P] Primitivos `Button`, `TextField`, `Card`, `StatusBadge`, `Dialog`, `Toast`, `Selo` em `frontend/src/components/ui/`
- [x] T023 Layouts `TestBanner`, `AuthShell`, `AreaPaciente` (barra inferior no celular), `AreaFarmacia` (menu lateral/barra inferior) em `frontend/src/components/layout/`
- [x] T024 Rotas das 14 telas, proteção por papel, 404 e tela de erro em português em `frontend/src/app/`
- [x] T025 [P] Componente `AvisoDiagnostico` (frase RDC) em `frontend/src/components/layout/AvisoDiagnostico.tsx`

**Ponto de controle**: ambiente de pé, seed roda, login dos dois perfis funciona.

---

## Fase 3: História 1 — Paciente cria conta e agenda (P1) 🎯 MVP

**Teste independente**: criar conta nova e agendar; aparece em "Próximo agendamento".

- [x] T026 [P] [US1] Teste unitário das regras de conta (código, CPF de balcão + nascimento, CPF com conta, celular 11 dígitos) em `backend/src/modules/contas/contas.service.test.ts`
- [x] T027 [P] [US1] Teste unitário das regras de horário (janela 14 dias, domingo, grade, passado, exame inativo) com relógio fixo em `backend/src/modules/agendamentos/horarios.test.ts`
- [x] T028 [US1] Módulo `contas` (`POST /contas`, transação que desfaz tudo em erro, sessão aberta) em `backend/src/modules/contas/`
- [x] T029 [US1] Horários livres, dias disponíveis e `POST /me/agendamentos` (409 `HORARIO_OCUPADO`) em `backend/src/modules/agendamentos/`
- [x] T030 [US1] `GET /me`, `GET /me/exames`, `GET /me/agendamentos?futuros=true` em `backend/src/modules/paciente/`
- [x] T031 [US1] Teste de integração: duas reservas simultâneas no mesmo horário → 1 sucesso e 1 conflito, em `backend/src/modules/agendamentos/agendamentos.routes.integration.test.ts`
- [x] T032 [P] [US1] Telas Entrar (`/`) e Criar conta (`/criar-conta`) em `frontend/src/features/sessao/` e `frontend/src/features/conta/`
- [x] T033 [US1] Tela Início (celular e computador) em `frontend/src/features/inicio/`
- [x] T034 [US1] Assistente Agendar (3 etapas, sucesso, mensagem de corrida) em `frontend/src/features/agendamento/`

## Fase 4: História 2 — Farmacêutico atende e registra (P1)

**Teste independente**: registrar resultado de agendamento de hoje → "Realizado" e visível ao paciente.

- [x] T035 [P] [US2] Teste unitário do resultado (faixa, arredondamento, data futura, valor ≥ 0, observação ≤ 500) em `backend/src/modules/atendimentos/atendimentos.service.test.ts`
- [x] T036 [US2] Agenda do dia com contadores e `PATCH /farmacia/agendamentos/:id/status` em `backend/src/modules/agendamentos/`
- [x] T037 [US2] Registrar, editar, ler e excluir atendimento (transações com o status do agendamento) em `backend/src/modules/atendimentos/`
- [x] T038 [US2] Teste de integração: registrar → `realizado`; excluir → `agendado`; paciente não acessa `/farmacia/*` (403), em `backend/src/modules/atendimentos/atendimentos.routes.integration.test.ts`
- [x] T039 [P] [US2] Tela Entrar como farmacêutico em `frontend/src/features/sessao/`
- [x] T040 [US2] Tela Agenda (navegação de dias, grade, Faltou, Cancelar com confirmação) em `frontend/src/features/agenda/`
- [x] T041 [US2] Formulário Registrar/Editar resultado em `frontend/src/features/atendimento/`

## Fase 5: História 3 — Paciente vê resultados e declaração (P2)

**Teste independente**: paciente do seed abre resultados e o comprovante.

- [x] T042 [US3] `GET /me/atendimentos` e comprovantes (paciente e farmácia) em `backend/src/modules/atendimentos/`
- [x] T043 [US3] Teste de integração de isolamento: paciente A não lê agendamentos, resultados nem comprovante do B, em `backend/src/modules/paciente/isolamento.integration.test.ts`
- [x] T044 [P] [US3] Tela Meus resultados em `frontend/src/features/resultados/`
- [x] T045 [P] [US3] Declaração de Serviço Farmacêutico (A4, imprimir) em `frontend/src/features/comprovante/`

## Fase 6: História 4 — Pacientes e fichas (P2)

**Teste independente**: cadastrar no balcão, registrar e ver a ficha com gráfico.

- [x] T046 [US4] Busca (sem acento, por dígitos do CPF), cadastro de balcão (409 CPF repetido) e ficha com séries do gráfico em `backend/src/modules/pacientes/` (+ testes)
- [x] T047 [P] [US4] Telas Pacientes e Novo paciente em `frontend/src/features/pacientes/`
- [x] T048 [US4] Ficha (dados, selos, próximos, gráfico recharts, histórico, excluir com confirmação) em `frontend/src/features/pacientes/`

## Fase 7: História 5 — Painel e Divulgar (P3)

**Teste independente**: Painel "30 dias" bate com o seed; QR leva a `/`.

- [x] T049 [P] [US5] Teste unitário dos indicadores e da série por dia/semana com relógio fixo em `backend/src/modules/painel/painel.service.test.ts`
- [x] T050 [US5] `GET /farmacia/painel` em `backend/src/modules/painel/`
- [x] T051 [P] [US5] Tela Painel (filtros, 6 cartões, gráfico de barras) em `frontend/src/features/painel/`
- [x] T052 [P] [US5] Tela Divulgar (link, texto WhatsApp, QR 1024 px, cartaz A4) em `frontend/src/features/divulgar/`

## Fase 8: Acabamento

- [x] T053 Lint, checagem de tipos e todos os testes verdes (`npm test`, `npm run test:integration`, tela)
- [x] T054 [P] Conferir cada tela contra `referencia/LOVABLE.md` (textos e regras) e em 360 px sem rolagem lateral, com o navegador do ambiente
- [x] T055 Percorrer o roteiro do `quickstart.md` (12 passos) com o ambiente de pé
- [x] T056 [P] Documentação viva: módulos em `docs/funcional/` (Conta e acesso, Agendamento, Agenda e atendimento, Resultados e declaração, Pacientes, Painel, Divulgar), índice, PRD (status "No ar") e `CHANGELOG.md` versão 0.1.0
- [x] T057 [P] `README.md` com como subir, popular e entrar (sem senhas)

---

## Dependências

- Fase 1 → Fase 2 → histórias.
- US1 e US2 dependem só da Fase 2; US3 usa atendimentos da US2; US4 usa a ficha + atendimentos da US2; US5 usa os dados do seed (independe das telas das outras).
- Ordem sugerida: US1 → US2 → US3 → US4 → US5 → Acabamento.

## Paralelo (exemplos)

- Fase 2: T010, T011, T012, T014 (funções puras) junto com T019–T022 (tela).
- US1: T026 e T027 (testes) juntos; T032 junto com T028–T030.
- US5: T051 e T052 juntos.

## Estratégia

1. **MVP** = Fases 1–3: paciente cria conta e agenda; conferir com a Paloma.
2. + US2: o ciclo do exame fecha (agenda → resultado).
3. + US3, US4, US5: paridade completa.
4. Acabamento e documentação → versão 0.1.0.
