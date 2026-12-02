# Contrato da API — 001 paridade com o Lovable

Base `/api/v1`. JSON. Erros sempre `{ "error": { "code", "message", "details" } }` com `message` em português pronto para a tela. Instantes em ISO 8601 UTC; datas de agenda `AAAA-MM-DD` e horas `HH:mm` no horário de Brasília; decimais como string (`"40.00"`). Listagens paginadas com `?page=&pageSize=` → `{ data, meta: { page, pageSize, total } }` (padrão do esqueleto do Golden Path); listas curtas sem paginação → `{ data }`. Sessão por cookie `HttpOnly` (`research.md` R4). Também: `GET /health`, `GET /health/ready`.

Legenda de acesso: **público**, **paciente** (só os próprios dados, id vem da sessão), **farmacêutico**.

## Sessão e conta

| Método e caminho | Acesso | O que faz | Erros principais |
|---|---|---|---|
| `POST /auth/paciente/entrar` `{cpf, senha}` | público | cria sessão do paciente (204 + cookie) | 401 `CREDENCIAIS_INVALIDAS` "CPF ou senha inválidos"; 429 `MUITAS_TENTATIVAS` |
| `POST /auth/farmaceutico/entrar` `{email, senha}` | público | cria sessão do farmacêutico | 401 "E-mail ou senha inválidos" |
| `POST /auth/sair` | logado | apaga a sessão | — |
| `GET /auth/eu` | logado | `{ papel, nome }` | 401 `NAO_AUTENTICADO` |
| `POST /contas` `{nome, cpf, nascimento, celular, senha, codigo}` | público | cria a conta do paciente (FR-002/003) e já abre a sessão | 422 com a mensagem exata do inventário §2.3 (CPF inválido, celular inválido, código inválido, data não confere); 409 "Este CPF já tem conta. Entre com sua senha." |

## Público (sem login)

| Método e caminho | O que devolve |
|---|---|
| `GET /loja` | nome da bandeira, logo, nome da loja, endereço, cidade, UF (**sem** o código de cadastro) |

## Paciente

| Método e caminho | O que faz |
|---|---|
| `GET /me` | nome do paciente |
| `GET /me/exames` | exames ativos (nome, categoria, descrição, unidade, preço, selo, orientação) |
| `GET /me/horarios-livres?exameId=&data=` | horários livres do dia já descontando ocupados e passados; dia fora da janela ou domingo → lista vazia |
| `GET /me/dias-disponiveis?exameId=` | hoje…hoje+14 sem domingos, com `temHorarioLivre` |
| `GET /me/agendamentos?futuros=true` | agendamentos `agendado` de hoje em diante, com exame e orientação |
| `POST /me/agendamentos` `{exameId, data, hora}` | agenda (regras R8); 409 `HORARIO_OCUPADO` "Este horário acabou de ser reservado. Escolha outro."; 422 `HORARIO_INDISPONIVEL` / `EXAME_INDISPONIVEL` |
| `GET /me/atendimentos?limit=` | resultados do paciente, mais recente primeiro (**sem** valor cobrado) |
| `GET /me/atendimentos/:id/comprovante` | dados da Declaração (CPF já mascarado `***.456.789-**`); de outro paciente → 404 |

## Farmácia (só farmacêutico)

| Método e caminho | O que faz |
|---|---|
| `GET /farmacia/loja` | dados da loja **com** código de cadastro (tela Divulgar) |
| `GET /farmacia/exames?incluirInativos=` | catálogo |
| `GET /farmacia/agenda?data=` | todos os agendamentos do dia (inclusive cancelados) + contadores Agendados/Realizados/Não compareceram |
| `PATCH /farmacia/agendamentos/:id/status` `{status: "nao_compareceu" \| "cancelado"}` | só a partir de `agendado`; 409 se já mudou |
| `GET /farmacia/pacientes?busca=&page=&pageSize=` | busca por nome (sem acento/maiúscula) ou dígitos do CPF; ordenado por nome; com idade, crônico, tem conta |
| `POST /farmacia/pacientes` `{nome, cpf, nascimento, celular?, cronico}` | cadastro de balcão; 409 "Já existe um paciente com este CPF." |
| `GET /farmacia/pacientes/:id` | ficha: dados, próximos agendamentos, histórico de atendimentos (com valor cobrado) e séries para o gráfico por exame |
| `POST /farmacia/atendimentos` `{pacienteId, exameId, agendamentoId?, realizadoEm, valorResultado, valorCobrado, observacao?}` | registra; se tiver agendamento: exame travado no do agendamento e agendamento → `realizado` na mesma transação |
| `GET /farmacia/atendimentos/:id` | para a tela de edição |
| `PATCH /farmacia/atendimentos/:id` | edita exame, resultado, data/hora, valor e observação |
| `DELETE /farmacia/atendimentos/:id` | exclusão lógica; agendamento ligado volta a `agendado` na mesma transação |
| `GET /farmacia/atendimentos/:id/comprovante` | mesma Declaração do paciente |
| `GET /farmacia/painel?periodo=hoje\|7dias\|30dias\|mes` | os 6 indicadores + série do gráfico (por dia ou por bloco de 7 dias), regras do inventário §3.8 |

## Validações de entrada comuns (Zod, na borda)

- CPF: 11 dígitos após remover máscara + dígitos verificadores.
- Data `AAAA-MM-DD` válida; hora `HH:mm`.
- Resultado: número; faixa e casas decimais conferidas no service contra o exame.
- Observação ≤ 500; senha 6–72; nome 3–120.

## Proteção de envio

Todo `POST` em `/api/v1` precisa de `Content-Type: application/json` (senão 415 `TIPO_NAO_SUPORTADO`) — research.md R4.
