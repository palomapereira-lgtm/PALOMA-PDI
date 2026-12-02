# Pesquisa e decisões técnicas — 001 paridade com o Lovable

Cada item: **Decisão**, **Por quê**, **Alternativas descartadas**. Quem lê o plano só precisa da seção "Para quem lê" do `plan.md`; aqui fica o detalhe.

## R1. Stack

- **Decisão**: stack padrão da constituição — PostgreSQL 16, API em Node 22 + TypeScript + Express 5 + Prisma 7 + Zod (cópia de `templates/backend/node`), tela em React + Vite + Tailwind 4 (base em `frontend/react`), tudo em Docker Compose.
- **Por quê**: princípio III. O Lovable usava TanStack Start + Supabase (banco, login e regras de acesso dentro do Supabase); nada disso existe no Golden Path.
- **Alternativas**: manter TanStack Start com Supabase self-hosted (opção A do handoff) — descartada porque foge da stack padrão e o Golden Path não tem guia de Supabase.

## R2. Tela em TypeScript e React 19

- **Decisão**: a tela é escrita em TypeScript (`.tsx`) com React 19 e Vite 6+, a partir do esqueleto `frontend/react`, que hoje é JavaScript com React 18.
- **Por quê**: as skills `component-development` e `styling-tailwind` exigem contrato de props em TypeScript; o código do Lovable (referência) já é React 19 + TS, o que facilita portar as telas.
- **Alternativas**: JavaScript puro como no esqueleto — descartado pela skill.

## R3. Bibliotecas acrescentadas na tela (justificativa exigida pelo princípio III)

| Biblioteca | Para quê | Por que não dá sem |
|---|---|---|
| `react-router` | 14 telas com endereço próprio (o QR Code aponta para `/`, links para fichas) | o esqueleto não tem rotas |
| `recharts` | gráfico de evolução na ficha e barras no Painel | mesma biblioteca do Lovable: o gráfico fica igual |
| `qrcode` | QR Code de 1024 px na tela Divulgar | mesma do Lovable |
| `lucide-react` | ícones do menu e dos botões | mesmos ícones do Lovable |
| `clsx` + `tailwind-merge` | função `cn` | exigidas pela skill `styling-tailwind` |
| `@fontsource/inter` | fonte Inter sem depender de site externo | identidade visual |

Não entram: shadcn/ui inteiro, TanStack Query, react-hook-form (instalado e não usado no Lovable). Primitivos (`Button`, `TextField`, `StatusBadge`, `Dialog`, `Toast`) são escritos em `components/ui/` conforme a skill.

## R4. Login e sessão (lacuna conhecida do Golden Path)

O `AGENTS.md` lista "Autenticação, JWT, senha" como lacuna. A decisão abaixo é a menor solução segura e fica isolada num módulo (`auth`) para ser trocada pelo provedor corporativo quando ele existir.

- **Decisão**:
  - Senha guardada só como hash **scrypt** (`node:crypto`, sem dependência nativa), com sal por usuário.
  - Sessão no servidor: tabela `sessoes` com o **hash** de um token aleatório de 32 bytes, validade de 7 dias (paciente) e 12 horas (farmacêutico); o token vai num cookie `HttpOnly`, `SameSite=Lax`, `Secure` fora do ambiente local, `Path=/`.
  - Paciente entra com CPF (11 dígitos) + senha; farmacêutico com e-mail + senha. Não existe mais o "e-mail sintético" do Supabase: o CPF é o identificador do paciente.
  - Sair apaga a sessão no banco.
  - Proteção contra força bruta: limite simples em memória de 10 tentativas por 15 minutos por identificador + IP, com mensagem genérica ("CPF ou senha inválidos").
  - Pedido de mudança (POST/PATCH/DELETE) só aceita `Content-Type: application/json` e o cookie é `SameSite=Lax`: bloqueia envio de formulário de outro site (CSRF).
- **Por quê**: o navegador fala só com a `web` (o Vite repassa `/api`), então cookie de mesma origem é o caminho mais simples, sem CORS e sem guardar token no navegador.
- **Alternativas**: JWT no `localStorage` (vulnerável a XSS, não dá para revogar); Keycloak/Cognito local (pesado para a v1 e depende de decisão do time de tecnologia — handoff §11).

## R5. Quem vê o quê (substitui as regras de acesso do Supabase)

- **Decisão**: o navegador **nunca** acessa o banco. Toda leitura e escrita passa pela API, que identifica o usuário pela sessão e aplica:
  - rotas `/api/v1/me/...` para o paciente, sempre filtradas pelo paciente da sessão (o id nunca vem do navegador);
  - rotas `/api/v1/farmacia/...` só para o papel farmacêutico;
  - testes de integração que tentam, com a sessão do paciente A, ler dados do paciente B (devem receber 404/403).
- **Por quê**: SC-005 e FR-005. No Lovable a proteção dependia das políticas do Supabase; aqui ela fica no service, testável.
- **Correção junto**: o código de cadastro da loja só é lido pelo farmacêutico (no Lovable qualquer logado lia).

## R6. Chaves e exclusão lógica

- **Decisão**: PK **UUIDv7** gerada pela aplicação (`@default(uuid(7)) @db.Uuid`) em todas as tabelas; `created_at`/`updated_at` `timestamptz`; `deleted_at` nas tabelas de domínio (pacientes, agendamentos, atendimentos, exames, lojas, bandeiras, usuarios). Excluir atendimento = marcar `deleted_at`.
- **Por quê**: ids aparecem no endereço das telas (ficha do paciente, comprovante); UUID evita adivinhar o próximo. É o mesmo tipo do Lovable (uuid). Soft delete é regra do `DATABASE.md` e ajuda na futura guarda de 5 anos (RDC 786, art. 81).
- **Alternativas**: `bigint` — descartado porque o id vai para a URL.

## R7. Um horário, um agendamento

- **Decisão**: índice único parcial `agendamentos (loja_id, data, hora) WHERE status IN ('agendado','realizado') AND deleted_at IS NULL`. A API traduz a violação (`P2002`) em `409 HORARIO_OCUPADO` com a mensagem "Este horário acabou de ser reservado. Escolha outro."
- **Por quê**: FR-008/SC-004. Incluir `realizado` no índice (no Lovable só `agendado`) faz o banco garantir a mesma regra que a tela já usava para mostrar horários ocupados, e elimina o caso em que excluir um atendimento criava dois agendamentos ativos no mesmo horário.
- **Faltou/Cancelado** liberam o horário (igual ao Lovable).

## R8. Regras de agendamento do paciente

- **Decisão**: validadas no service (`agendamentos.service`) em vez de gatilho do banco: exame ativo; data entre hoje e hoje+14 (fuso `America/Sao_Paulo`); segunda a sábado; hora em 08:00…17:30 de 30 em 30; se hoje, hora depois de agora. Banco reforça com `CHECK` de minuto (00 ou 30) e faixa de hora.
- **Por quê**: regra de negócio no service é o padrão da skill `node-api-development` e é coberta por teste unitário com relógio fixo (`node-unit-testing`).

## R9. Datas, horas e fuso

- **Decisão**: agendamento guarda `data` (`date`) e `hora` (`time`) no horário de Brasília (como no Lovable); atendimento guarda `realizado_em` (`timestamptz`). A API responde instantes em ISO 8601 UTC (contrato do `BACKEND.md`) e datas/horas de agenda como `"2026-12-02"` / `"08:30"`. Toda conta de "hoje/agora" usa `America/Sao_Paulo` (via `Intl`, sem biblioteca extra). A tela formata `dd/mm/aaaa`, `HH:mm`, `R$ 0,00` com `Intl` em `pt-BR`.

## R10. Dinheiro e resultado

- **Decisão**: `numeric(10,2)` para preço e valor cobrado; `numeric(12,4)` para resultado (até 4 casas, limite do exame). A API trafega como **string decimal** ("40.00") para não perder precisão; a tela converte com vírgula.

## R11. Dados de demonstração (seed)

- **Decisão**: script TypeScript `npm run seed` na API (dentro do container), em vez de SQL puro em `seeds/`.
- **Por quê**: o seed precisa de datas relativas a hoje (como o `recarregar_seed()` do Lovable) e de senhas com hash; senhas e código de cadastro vêm do `.env` (`SEED_SENHA_FARMACEUTICO`, `SEED_SENHA_PACIENTES`, `SEED_CODIGO_CADASTRO`), nunca do repositório (FR-024). Continua sendo só DML, idempotente (apaga e recria os dados fictícios), só para local/dev, como pede o `DATABASE.md`.
- **Conteúdo**: idêntico ao seed do Lovable (`referencia/LOVABLE.md` §6), incluindo os 5 pacientes, 15 atendimentos, 2 faltas, 1 cancelamento e 7 agendados.

## R12. Logo e ícone

- **Decisão**: usar o ícone SVG do Radar já copiado (`referencia/lovable/src/assets/marca/radar-saude-icone.svg`). O logo da bandeira (PNG) não veio na cópia; será baixado do app publicado no Lovable durante a implementação. Se não for possível, entra um marcador de texto "Farmácia Super Popular" até a Paloma enviar o arquivo (pendência já listada no PRD).

## R13. Impressão (Declaração e cartaz)

- **Decisão**: impressão pelo navegador (`window.print()`) com CSS de impressão A4, margem 12 mm, igual ao Lovable. Sem gerar PDF no servidor.

## R14. Portas e convivência com o Golden Path

- **Decisão**: Compose próprio em `atencao-farmaceutica/` com `name: atencao-farmaceutica` e portas padrão **3100 (tela), 4100 (API), 5532 (banco)**, configuráveis no `.env`, publicadas só em `127.0.0.1`.
- **Por quê**: a raiz do repositório já tem um Compose de exemplo usando 3000/4000/5432; portas diferentes deixam os dois rodarem sem conflito.

## R15. Testes

- **Decisão**:
  - API: Vitest para regras (CPF, horários, faixa do resultado, indicadores do painel) com TDD; Supertest + banco `_test` para os fluxos HTTP, incluindo isolamento entre pacientes e corrida de horário (duas reservas simultâneas → 1 sucesso, 1 conflito).
  - Tela: Vitest nas funções puras de `lib/` (máscaras, formatação). Verificação visual de 360 px feita com o navegador do ambiente na validação (quickstart).
- **Por quê**: as skills de teste do Golden Path cobrem a API; a tela não tem skill de teste, então o teste fica nas funções puras.

## R16. Fora desta entrega (registrado para não esquecer)

Publicação na AWS, CI/CD de deploy, observabilidade e login corporativo dependem do time de tecnologia (handoff §11). O CI do repositório continua o do Golden Path.
