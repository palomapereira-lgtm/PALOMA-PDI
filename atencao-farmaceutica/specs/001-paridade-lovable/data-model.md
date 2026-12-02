# Modelo de dados — 001 paridade com o Lovable

PostgreSQL 16, modelo em `backend/prisma/schema.prisma`, migrations pelo Prisma Migrate (índices parciais e collation editados à mão com `--create-only`, conforme `DATABASE.md`).

Convenções (todas as tabelas): PK `id uuid` UUIDv7 gerada pela aplicação; `created_at`/`updated_at timestamptz`; `deleted_at timestamptz NULL` nas tabelas de domínio; nomes no plural em `snake_case`; colunas de nome/endereço com collation `pt_br` (ICU). Decisão da PK: `research.md` R6.

## Tipos enumerados

- `papel_usuario`: `farmaceutico`, `paciente`
- `status_agendamento`: `agendado`, `realizado`, `nao_compareceu`, `cancelado`

## Tabelas

### `bandeiras`
| Coluna | Tipo | Regra |
|---|---|---|
| nome | text pt_br | obrigatório |
| logo_arquivo | text | nome do arquivo de imagem servido pela tela (ex.: `super-popular.png`) |

### `lojas`
| Coluna | Tipo | Regra |
|---|---|---|
| bandeira_id | uuid → bandeiras | obrigatório |
| nome, endereco, cidade | text pt_br | obrigatórios |
| uf | char(2) | obrigatório |
| codigo_cadastro | text | código para o paciente criar conta; comparado sem maiúsculas/espaços; lido só pelo farmacêutico |

### `exames`
| Coluna | Tipo | Regra |
|---|---|---|
| nome, categoria | text pt_br | obrigatórios |
| descricao, selo_preparo, orientacao | text | opcionais |
| unidade | text | obrigatório (ex.: `mUI/L`) |
| casas_decimais | smallint | 0–4 |
| faixa_min, faixa_max | numeric(12,4) | `faixa_min < faixa_max`; só contra erro de digitação |
| preco_padrao | numeric(10,2) | ≥ 0 |
| ativo | boolean | padrão `true`; inativo não aparece para o paciente |

### `usuarios`
| Coluna | Tipo | Regra |
|---|---|---|
| papel | papel_usuario | obrigatório |
| nome | text pt_br | obrigatório |
| email | text | obrigatório para farmacêutico; único entre ativos (minúsculas) |
| cpf | char(11) | obrigatório para paciente; único entre ativos |
| senha_hash | text | scrypt com sal (nunca a senha) |
| | | `CHECK`: farmacêutico tem e-mail; paciente tem CPF |

### `sessoes`
Tabela técnica (sem soft delete; linhas apagadas ao sair ou ao vencer).
| Coluna | Tipo | Regra |
|---|---|---|
| usuario_id | uuid → usuarios | obrigatório |
| token_hash | text | SHA-256 do token do cookie; único |
| expira_em | timestamptz | obrigatório |

### `pacientes`
| Coluna | Tipo | Regra |
|---|---|---|
| loja_id | uuid → lojas | obrigatório |
| usuario_id | uuid → usuarios | opcional (nulo = "Sem conta"); único entre ativos |
| nome | text pt_br | 3–120 caracteres |
| cpf | char(11) | só dígitos, dígitos verificadores válidos; único entre ativos |
| nascimento | date | não futura |
| celular | text | só dígitos, 10–11 (balcão) / 11 (conta pelo app); opcional |
| cronico | boolean | padrão `false` |

**Dado pessoal sensível** (saúde, CPF): nesta versão **só dados fictícios**. Retenção/anonimização e consentimento ficam para a v2 (LGPD completa — PRD, fora do escopo).

### `agendamentos`
| Coluna | Tipo | Regra |
|---|---|---|
| loja_id | uuid → lojas | obrigatório |
| paciente_id | uuid → pacientes | obrigatório |
| exame_id | uuid → exames | obrigatório |
| data | date | dia no horário de Brasília |
| hora | char(5) `HH:mm` | 08:00–17:30, minutos 00 ou 30 (`CHECK`); texto para comparar sem fuso |
| status | status_agendamento | padrão `agendado` |

Índices:
- **único parcial** `agendamentos_horario_ocupado_uidx (loja_id, data, hora) WHERE status IN ('agendado','realizado') AND deleted_at IS NULL` — um horário, um agendamento (R7).
- `(loja_id, data)` para a agenda do dia e o painel; `(paciente_id)`.

### `atendimentos`
| Coluna | Tipo | Regra |
|---|---|---|
| loja_id | uuid → lojas | obrigatório |
| paciente_id | uuid → pacientes | obrigatório |
| exame_id | uuid → exames | obrigatório |
| agendamento_id | uuid → agendamentos | opcional; único entre ativos |
| farmaceutico_id | uuid → usuarios | obrigatório (quem registrou) |
| valor_resultado | numeric(12,4) | dentro da faixa do exame, arredondado às casas do exame |
| realizado_em | timestamptz | não futuro |
| valor_cobrado | numeric(10,2) | ≥ 0 |
| observacao | text | até 500 caracteres (`CHECK`) |

Índices: `(paciente_id)`, `(loja_id, realizado_em)`.

## Transições de status do agendamento

```text
                 registrar resultado
   agendado ─────────────────────────► realizado
     │  │  ◄──────────────────────────────┘ excluir atendimento
     │  └── "Faltou" ──► nao_compareceu
     └───── "Cancelar" ─► cancelado
```

- Só sai de `agendado` para os outros três; `nao_compareceu` e `cancelado` são finais nesta versão.
- Registrar resultado e mudar o status acontecem na **mesma transação**; idem excluir atendimento e voltar a `agendado`.

## Relação com o modelo do Lovable

| Lovable | Aqui | Motivo |
|---|---|---|
| `auth.users` + `user_roles` | `usuarios` (com `papel`) + `sessoes` | login próprio (R4) |
| `paciente.user_id` sem FK | `pacientes.usuario_id` com FK | ponto de atenção do inventário |
| `atendimento.farmaceutico_id` sem FK | com FK para `usuarios` | idem |
| `loja.codigo_convite` | `lojas.codigo_cadastro` | mesmo nome da tela ("Código de cadastro") |
| índice único só em `agendado` | `agendado` + `realizado` | R7 |
| exclusão física | `deleted_at` | `DATABASE.md` |
| nomes no singular | plural | `DATABASE.md` |
