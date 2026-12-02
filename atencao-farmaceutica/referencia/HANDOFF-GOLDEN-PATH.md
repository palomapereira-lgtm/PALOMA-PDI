# Radar Saúde — Handoff para o Golden Path da Farmarcas

> Documento de continuidade do app **Radar Saúde** (Sistema de Atenção Farmacêutica · v1), construído no Lovable, para migração ao **golden path** da Farmarcas (repositório-modelo com hospedagem e deploy padrão da empresa: AWS + GitHub Actions).
>
> Responsável: Paloma Pereira (PO Sênior, Farmarcas) · Gerado em 02/12/2026
> Fonte de verdade de produto: `PROJETO.md` (Projeto "Sistema de Atenção Farmacêutica (V1)" no Claude) e a página de Definição do Produto no Confluence.
> Estado do código descrito aqui: commit `7ce10458d72060f08399dd70906adcb63470b857` do projeto Lovable (última edição em 10/11/2026).

---

## 1. O que é o app (resumo)

Aplicação web, mobile-first, para o ciclo do exame na farmácia:

1. **Paciente** entra com CPF + senha (pelo QR Code da loja), cria a conta no primeiro acesso, **agenda** o exame e vê **seus resultados**.
2. **Farmacêutico** vê a **agenda do dia**, **registra o resultado** (o agendamento vira "Realizado"), gerencia pacientes e fichas (com gráfico de evolução).
3. **Dono/gerente** vê o **painel** (exames, faturamento, ticket médio, pacientes, agendamentos, comparecimento) e a tela **Divulgar** (link, QR Code, cartaz A4).

Premissas da v1 que continuam valendo até decisão em contrário:
- **Somente dados fictícios** (LGPD: dados de saúde são sensíveis). Faixa "Versão de teste — dados fictícios" em todas as telas.
- **Uma loja**, sem multi-loja nem perfis além de `farmaceutico` e `paciente`.
- **Catálogo genérico de exames**, só **TSH ativo** (R$ 40,00); Glicemia capilar cadastrada como inativa.
- **Sem interpretação clínica** (sem faixas de referência, sem "bom/ruim").
- pt-BR: `dd/mm/aaaa`, `HH:mm`, `R$ 0,00`; fuso `America/Sao_Paulo`.

## 2. Situação atual

| Item | Status |
| --- | --- |
| Pedido 1/1b — base visual, marca, bandeira, rotas | ✅ Entregue (05–06/11) |
| Pedido A — banco, logins, seed, Início e agendamento do paciente | ✅ Aprovado (10/11) |
| Pedido B — agenda, registro, pacientes/ficha, painel, divulgar | ✅ Entregue (10/11), aguardando teste completo |
| Requisitos RDC 786 no app (frase obrigatória + Declaração de Serviço Farmacêutico) | ✅ No app |
| Pedido C — lista única de ajustes | ⏳ Não iniciado |
| App publicado no Lovable (link restrito, ver `PROJETO.md` §14) | ✅ No ar |

- **Projeto Lovable:** "Radar Saúde", workspace **Team Pricing** (plano Pro). Editor: `https://lovable.dev/projects/42b3e793-ab43-44da-9851-3a3f8b79e0bb`
- **Banco:** Lovable Cloud (Supabase gerenciado pelo Lovable: Postgres + Auth).
- O link publicado e as credenciais de demonstração **não estão neste arquivo de propósito** (ele pode ir para um repositório). Ver `PROJETO.md` §14 — e trocar todas as senhas/códigos no novo ambiente.

## 3. Stack atual

| Camada | Tecnologia |
| --- | --- |
| Framework | **TanStack Start** (React 19 + TanStack Router, SSR + server functions) |
| Build | Vite 8 via `@lovable.dev/vite-tanstack-config` · Nitro (alvo padrão do Lovable: Cloudflare) |
| UI | Tailwind CSS 4 + shadcn/ui (Radix) · lucide-react · recharts (gráficos) · qrcode |
| Formulários/validação | react-hook-form + zod |
| Dados | `@supabase/supabase-js` 2.x · TanStack Query |
| Banco | PostgreSQL (Supabase) com **RLS** · migrações SQL em `drizzle/migrations/` |
| Auth | **Supabase Auth** (e-mail + senha; paciente usa e-mail sintético a partir do CPF) |
| Testes | Vitest + Testing Library (`src/test/app-routing.test.tsx`) |
| Gerenciador de pacotes | **bun** (`bun.lock`) |

Scripts (`package.json`): `dev`, `build`, `preview`, `lint`, `format`, `test`.

## 4. Estrutura do código

```
drizzle/migrations/          SQL do banco (0000 schema+RLS+funções, 0001 e 0002 seed e código de convite)
scripts/recarregar-seed.ts   recarrega dados fictícios (chama public.recarregar_seed())
src/
  assets/bandeiras/super-popular.png   logo da bandeira
  assets/marca/radar-saude-icone.svg   ícone Radar Saúde
  config/loja.ts             dados da loja demo
  components/                AuthShell, Marca, RadarSignature, TestBanner, StatusBadge,
                             ResultadoItem, AvisoDiagnostico (frase RDC), Comprovante (Declaração)
  components/farmacia/       AtendimentoForm, Selos
  components/ui/             shadcn/ui
  integrations/supabase/     clientes Supabase (browser e servidor), middleware de auth, tipos gerados
  lib/
    conta.functions.ts       server function "criar conta do paciente" (usa service role)
    farmacia-dados.ts        consultas da área do farmacêutico
    paciente-dados.ts        consultas da área do paciente
    formato.ts               CPF (validação/máscara), datas, moeda, emailDoCpf
    sessao.ts                sessão/papel do usuário
  routes/                    rotas (file-based, TanStack Router)
  server.ts / start.ts / router.tsx
```

### Rotas

| Rota | Tela | Acesso |
| --- | --- | --- |
| `/` | Entrar (paciente: CPF + senha) — destino do QR Code | público |
| `/criar-conta` | Criar minha conta (exige código de cadastro da farmácia) | público |
| `/inicio` | Início do paciente (layout app no celular, página no desktop) | paciente |
| `/agendar` | Exame → dia/horário → confirmar | paciente |
| `/meus-resultados` | Lista de resultados (sem gráfico, sem valores cobrados) | paciente |
| `/farmaceutico/login` | Login e-mail + senha | público |
| `/farmaceutico` | Agenda do dia | farmacêutico |
| `/farmaceutico/pacientes` (`/novo`, `/:id`) | Busca, cadastro de balcão, ficha | farmacêutico |
| `/farmaceutico/pacientes/:id/atendimentos/novo` e `/:atendimentoId/editar` | Registrar/editar resultado | farmacêutico |
| `/farmaceutico/painel` | Painel do gerente | farmacêutico |
| `/farmaceutico/divulgar` | Link, QR Code, cartaz A4, texto para redes | farmacêutico |

Layouts: `src/routes/_paciente/route.tsx` (protege rotas do paciente) e `src/routes/farmaceutico/_area.tsx` (protege a área da farmácia; menu lateral no desktop, barra inferior no celular).

## 5. Modelo de dados (PostgreSQL)

Enums: `app_role` (`farmaceutico`, `paciente`) · `agendamento_status` (`agendado`, `realizado`, `nao_compareceu`, `cancelado`).

| Tabela | Campos principais | Observações |
| --- | --- | --- |
| `user_roles` | `user_id` → `auth.users`, `role` | único (user_id, role) |
| `bandeira` | `nome`, `logo` | |
| `loja` | `bandeira_id`, `nome`, `endereco`, `cidade`, `uf`, `codigo_convite` | código exigido no cadastro do paciente |
| `exame` | `nome`, `categoria`, `descricao`, `unidade`, `casas_decimais`, `faixa_min/max`, `preco_padrao`, `selo_preparo`, `orientacao`, `ativo` | catálogo genérico |
| `paciente` | `loja_id`, `nome`, `cpf` (11 dígitos, único), `nascimento`, `celular`, `cronico`, `user_id` (nulo = sem conta) | |
| `agendamento` | `loja_id`, `paciente_id`, `exame_id`, `data`, `hora`, `status` | **índice único parcial** (loja, data, hora) onde `status='agendado'` |
| `atendimento` | `paciente_id`, `exame_id`, `valor_resultado`, `realizado_em`, `valor_cobrado`, `observacao` (≤500), `agendamento_id` (único), `farmaceutico_id` | |

Funções e gatilhos:
- `has_role(user, role)` e `meu_paciente_id()` — usados nas políticas RLS (security definer).
- `validar_agendamento_paciente()` (trigger `before insert` em `agendamento`) — para paciente: horário futuro, até 14 dias, seg–sáb, 08:00–17:30 de 30 em 30 min, exame ativo.
- `horarios_ocupados(loja, de, ate)` — devolve horários ocupados sem expor quem agendou.
- `recarregar_seed()` — apaga e recria dados fictícios com datas relativas a hoje (só `service_role`).

Políticas RLS (resumo):
- Catálogo, loja, bandeira: leitura para autenticados; escrita só farmacêutico.
- Paciente/agendamento/atendimento: farmacêutico gerencia tudo; **paciente só lê o que é dele** (via `meu_paciente_id()`) e só insere agendamento para si com status `agendado`.

## 6. Regras de negócio que precisam sobreviver à migração

- Login do paciente: CPF → e-mail sintético `<cpf>@paciente.radarsaude.app` no Supabase Auth (`emailDoCpf` em `formato.ts`).
- Criar conta (`conta.functions.ts`, roda no servidor com service role): valida CPF, celular (11 dígitos) e **código de convite da loja**; se o CPF já foi cadastrado no balcão sem conta, exige a mesma data de nascimento e vincula; se já tem conta, recusa; em erro, desfaz o usuário criado.
- Um horário = um agendamento ativo (garantido no banco). Mensagem de corrida: "Este horário acabou de ser reservado. Escolha outro."
- Registrar resultado a partir do agendamento → atendimento ligado e agendamento `realizado`. Excluir atendimento → agendamento volta a `agendado`.
- Resultado respeita unidade, casas decimais e faixa do exame (só contra erro de digitação). Data não pode ser futura.
- Painel: filtros Hoje · 7 dias · 30 dias (padrão) · Mês atual; comparecimento = realizados ÷ agendamentos já passados (sem cancelados).
- Frase obrigatória RDC 786 ("ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA.") em Meus resultados, Início, Registrar resultado e ficha; Declaração de Serviço Farmacêutico imprimível por atendimento.
- Identidade visual CRM Radar (tokens em `PROJETO.md` §10), fonte Inter, mobile-first sem rolagem horizontal em 360 px.

## 7. O que é específico do Lovable (remover ou substituir)

| Item | O que fazer |
| --- | --- |
| `@lovable.dev/vite-tanstack-config` em `vite.config.ts` | Trocar por config Vite própria com `tanstackStart`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite-tsconfig-paths` e Nitro com preset AWS (ver §8) |
| `src/integrations/supabase/previewAuthStorage.ts` | Usar o storage padrão do supabase-js (só existe para a prévia do Lovable) |
| `src/lib/lovable-error-reporting.ts`, `error-capture.ts`, `error-page.ts` | Substituir pela observabilidade padrão do golden path |
| `src/integrations/supabase/cron-auth.ts`, `auth-attacher.ts`, `auth-middleware.ts` | Revisar; manter o middleware de auth se o Supabase continuar |
| `.lovable/`, `AGENTS.md` (bloco LOVABLE), `bunfig.toml` | Remover após desligar a sincronização com o Lovable |
| Lovable Cloud (Postgres + Auth) | Novo banco/auth do ambiente Farmarcas (decisão em §8) |
| Variáveis de ambiente | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (browser) · `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (servidor). **Nunca** commitar valores; o `.env` do Lovable fica fora do repositório novo |

## 8. Plano de migração sugerido

**Passo 0 — Decisões com o time de tecnologia (antes de codar)**
1. **Banco e autenticação.** O app depende de Supabase Auth + RLS.
   - *Opção A (menor esforço):* um projeto Supabase da Farmarcas (ou Supabase self-hosted na AWS). As migrações rodam quase como estão; o código muda pouco.
   - *Opção B (padrão AWS puro):* RDS PostgreSQL + o provedor de identidade da empresa (ex.: Cognito). Exige reescrever o login, trocar `auth.uid()`/RLS por autorização no backend (ou RLS com claims do JWT) e mover as consultas do browser para server functions.
2. **Runtime:** container (ECS/Fargate) com Nitro preset `node-server`, ou Lambda com preset `aws-lambda`. Confirmar qual o golden path suporta.
3. **Gerenciador de pacotes:** manter bun ou padronizar em npm/pnpm conforme o repositório-modelo.
4. **Domínio e ambientes:** dev/homolog/prod, domínio interno, e se a v1 em AWS continua só com dados fictícios.

**Passo 1 — Exportar o código**
- No editor do Lovable: conectar ao GitHub (organização da Farmarcas, se permitido) e exportar o repositório. Alternativa: baixar o código.
- Criar o repositório a partir do **template do golden path** e trazer `src/`, `drizzle/migrations/`, `scripts/`, `public/`, configs de TS/ESLint/Prettier/Vitest.
- Depois da migração, **desligar a sincronização** com o Lovable para não haver dois lugares de edição.

**Passo 2 — Build fora do Lovable**
- Reescrever `vite.config.ts` sem o pacote do Lovable; configurar o preset do Nitro.
- `bun install && bun run build && bun run test` passando localmente.

**Passo 3 — Banco**
- Aplicar `0000` → `0001` → `0002` no novo Postgres (são SQL puro; dependem do schema `auth` do Supabase na Opção A).
- Criar o usuário farmacêutico e os 3 pacientes com conta (e-mails sintéticos) no Auth; rodar `select public.recarregar_seed();` com service role.
- **Não há dados para migrar**: tudo é fictício e recriado pelo seed.
- Gerar novo `codigo_convite` e novas senhas (as da demo ficaram expostas a convidados).

**Passo 4 — CI/CD (GitHub Actions do golden path)**
- Pipeline: install → lint → test → build → deploy.
- Segredos no cofre da empresa (`SUPABASE_SERVICE_ROLE_KEY` nunca no bundle do browser).
- Migrações versionadas no pipeline (ou passo manual documentado).

**Passo 5 — Validação (mesmos critérios de aceite da v1)**
- [ ] QR Code → tela Entrar
- [ ] Paciente novo cria conta (com código) e agenda TSH
- [ ] Agendamento aparece na agenda da loja
- [ ] Registrar resultado → "Realizado" → paciente vê em Meus resultados
- [ ] Ficha com gráfico (paciente do seed com ≥ 3 registros)
- [ ] Painel com números batendo com os registros
- [ ] Mesmo horário não pode ser agendado duas vezes
- [ ] Paciente A nunca vê dados do paciente B (testar via API, não só pela tela)
- [ ] Sem rolagem horizontal em 360 px; faixa de teste em todas as telas
- [ ] Desligar/despublicar a versão no Lovable só quando Paloma pedir

## 9. Pendências herdadas da v1

- Pedido C (ajustes dos testes) não foi feito: levantar a lista com Paloma antes de migrar ou fazer já no novo repositório.
- Conferir área do farmacêutico no celular e no desktop.
- Trocar o logo da bandeira pela versão 209×81 px; para o cartaz A4, SVG ou PNG ≥ 600 px.
- Validar com farmacêutico: texto de orientação de preparo e preço fictício.
- Atualizar a página do Confluence com as mudanças v2 a v4.
- Paloma: confirmar que o token do GitHub criado em 06/11 foi apagado.

## 10. Para a v2 (produto real) — fora do escopo da migração, mas impacta arquitetura

- **LGPD completa** para dados de saúde reais (base legal, consentimento, criptografia, logs de acesso, retenção, DPO).
- **RDC 786/2023:** TSH com aparelho exige contrato com laboratório supervisor (art. 10); guarda de registros por 5 anos (art. 81); rastreabilidade do lote (arts. 66 e 94); alvará indicando os exames (art. 28) e CNES; CRF real e assinatura do farmacêutico na Declaração.
- Multi-loja e multi-bandeira (o modelo já tem `bandeira` e `loja`; falta link/QR por loja e permissões por perfil).
- Recuperação de senha do paciente, lembretes (WhatsApp/SMS), remarcação/cancelamento pelo paciente.
- Integração com o **CRM Radar** (segmentar clientes e cruzar uso do serviço com comportamento de compra) e com ERP/PDV.

## 11. Perguntas para levar ao time de tecnologia

1. O golden path suporta TanStack Start (SSR em Node) ou só SPA estática + API separada?
2. Supabase é aceito na stack da Farmarcas, ou o padrão é RDS + Cognito?
3. Qual preset de runtime (container ou Lambda) e qual domínio?
4. Onde ficam os segredos e como rodam as migrações no pipeline?
5. Há padrão de observabilidade (logs, erros) e de analytics (Mixpanel) para plugar?
6. Quem é o dono técnico do repositório depois da migração?

---

### Como usar este arquivo com o Claude Code

Coloque este arquivo e o `PROJETO.md` na raiz do novo repositório e comece a sessão com algo como:

> Leia `HANDOFF-GOLDEN-PATH.md` e `PROJETO.md`. Estamos migrando o Radar Saúde do Lovable para o golden path da Farmarcas. Decisões já tomadas: [banco/auth], [runtime]. Comece pelo Passo 2 (build fora do Lovable) sem alterar regras de negócio nem telas. Não commite segredos.
