# Plano de implementação: Atenção Farmacêutica v1 — paridade com o Lovable

**Pasta**: `specs/001-paridade-lovable` | **Data**: 2026-12-02 | **Spec**: [spec.md](spec.md)

## Resumo

Reescrever o app Radar Saúde do Lovable na stack do Golden Path, com as mesmas telas, regras e textos: banco PostgreSQL, uma API em Node.js que concentra todas as regras e o controle de quem vê o quê, e a tela em React + Tailwind, tudo subindo com um comando no Docker. Detalhes e alternativas em [research.md](research.md); tabelas em [data-model.md](data-model.md); endereços da API em [contracts/api.md](contracts/api.md); roteiro de validação em [quickstart.md](quickstart.md).

## Para quem lê

- **Escolhi**: as três peças padrão da Farmarcas (banco, serviço central e tela), rodando no Docker. **Por quê**: é o caminho da empresa; o Lovable usava serviços próprios dele que não existem aqui.
- **Escolhi**: o próprio app cuida do login (senha guardada embaralhada, sessão que expira). **Por quê**: o Golden Path ainda não tem padrão de login; a peça fica separada para trocar pelo login da empresa depois.
- **Escolhi**: toda regra de "quem vê o quê" fica no serviço central, com testes que tentam ver dados de outro paciente. **Por quê**: no Lovable isso dependia de configuração escondida no banco; aqui fica à vista e testada.
- **Escolhi**: dados de demonstração recriados por um comando, com senhas e código novos que ficam só no seu computador. **Por quê**: os do Lovable foram vistos por convidados.

## Contexto técnico

**Linguagem/Versão**: TypeScript; Node 22 (API); React 19 + Vite (tela)

**Dependências principais**: API — Express 5, Prisma 7, Zod 4, pino (esqueleto `templates/backend/node`). Tela — React Router, Tailwind 4, recharts, qrcode, lucide-react, clsx + tailwind-merge (justificativa em R3).

**Banco**: PostgreSQL 16 (`postgres:16-alpine`), migrations Prisma.

**Testes**: Vitest (regras), Supertest com banco `_test` (fluxos HTTP), Vitest na tela (funções puras).

**Plataforma**: Docker Compose local; navegador no celular e no computador.

**Tipo de projeto**: aplicação web (API + tela).

**Desempenho**: telas abrem em menos de 1 s no ambiente local com o seed; volume de uma loja (dezenas de agendamentos por dia).

**Restrições**: sem rolagem horizontal em 360 px; textos idênticos ao inventário; fuso `America/Sao_Paulo`; só dados fictícios; nenhum segredo no git.

**Escala**: 1 loja, 14 telas, ~25 endereços de API, 8 tabelas.

## Verificação da constituição

| Princípio | Situação |
|---|---|
| I. Spec Kit | ✅ spec aprovada; plano em aprovação; tarefas e código depois |
| II. Tudo no Docker | ✅ Compose próprio, `.env` fora do git, portas só em `127.0.0.1` |
| III. Stack padrão | ✅ Postgres 16, Node 22 + TS + Prisma, React + Vite + Tailwind. Acréscimos justificados (R2, R3) |
| IV. Banco só por migration | ✅ Prisma Migrate; seed só com dados (R11) |
| V. Dados locais protegidos | ✅ nenhum comando destrutivo previsto; seed apaga só os dados fictícios das tabelas do app e pede o `.env` preenchido |
| VI. Linguagem simples | ✅ |
| VII. Começar pequeno | ✅ paridade primeiro; entrega por fatias (conta+agendamento → atendimento → resultados → pacientes → painel/divulgar), cada uma testável |
| VIII. Agente decide o técnico | ✅ |
| IX. App fora do Golden Path | ⚠️ ver "Desvios justificados" |
| X. Documentação viva | ✅ PRD criado; funcional e changelog atualizados ao fechar o implement |

Lacuna do Golden Path tratada: **login/senha** (listada em "Lacunas conhecidas" do `AGENTS.md`) — solução mínima e isolada em R4.

Reavaliação após o desenho (fase 1): sem novas violações.

## Estrutura do projeto

### Documentação (esta funcionalidade)

```text
specs/001-paridade-lovable/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/api.md
└── tasks.md            (próxima etapa)
```

### Código (dentro de `atencao-farmaceutica/`)

```text
docker-compose.yml          # postgres, api, web (name: atencao-farmaceutica)
.env.example                # portas 3100/4100/5532, credenciais locais, variáveis do seed (sem valores reais)
backend/                    # cópia de templates/backend/node
├── prisma/schema.prisma + migrations/
├── src/
│   ├── config/ shared/     # do esqueleto (env, erros, logger, middlewares)
│   ├── shared/auth/        # hash de senha, sessão, middleware de papel, limite de tentativas
│   ├── shared/tempo.ts     # hoje/agora em America/Sao_Paulo
│   ├── shared/cpf.ts
│   ├── modules/
│   │   ├── auth/           # entrar, sair, eu
│   │   ├── contas/         # criar conta do paciente
│   │   ├── loja/
│   │   ├── exames/
│   │   ├── agendamentos/   # horários livres, agendar, agenda do dia, status
│   │   ├── atendimentos/   # registrar, editar, excluir, comprovante
│   │   ├── pacientes/      # busca, balcão, ficha
│   │   └── painel/
│   └── seed/recarregar.ts  # npm run seed
frontend/                   # base frontend/react, convertida para TypeScript
├── public/marca/           # ícone Radar, logo da bandeira
└── src/
    ├── app/                # rotas e páginas finas (14 telas)
    ├── components/ui/      # Button, TextField, StatusBadge, Dialog, Toast, Card…
    ├── components/layout/  # AuthShell, TestBanner, AreaPaciente, AreaFarmacia
    ├── features/
    │   ├── sessao/  conta/  agendamento/  inicio/  resultados/  comprovante/
    │   ├── agenda/  pacientes/  atendimento/  painel/  divulgar/
    ├── lib/                # api (fetch), formato (CPF, celular, datas, moeda), cn
    └── styles/globals.css  # tokens do CRM Radar (referencia/LOVABLE.md §7)
```

**Decisão de estrutura**: `backend/` e `frontend/` como no Golden Path (API e tela separadas, cada uma com seu Dockerfile copiado dos modelos). Os nomes das tabelas e rotas seguem o vocabulário do negócio em português, como no Lovable.

## Desvios justificados

| Desvio | Por que é necessário | Alternativa mais simples descartada |
|---|---|---|
| App numa pasta dentro do repositório do Golden Path (princípio IX) | Decisão explícita da Paloma em 02/12/2026 | Repositório separado — descartado pela dona do produto |
| Seed em TypeScript em vez de SQL em `seeds/` | datas relativas a hoje, hash de senha e segredos lidos do `.env` (R11) | SQL fixo — datas ficariam velhas e as senhas iriam para o git |
| Login feito pelo app | lacuna do Golden Path (R4) | Provedor externo — depende de decisão do time de tecnologia |
