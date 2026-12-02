# Pacientes e ficha

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
O farmacêutico encontra pacientes, cadastra quem chega no balcão e acompanha a evolução dos resultados.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Farmacêutico | Buscar, cadastrar, ver ficha, registrar/editar/excluir atendimento | Excluir paciente pela tela |

## O que a pessoa vê
- **Pacientes**: busca "Buscar por nome ou CPF", lista em ordem alfabética com CPF, idade e selos "Crônico", "Tem conta no app" ou "Sem conta"; botão "Novo paciente".
- **Novo paciente**: Nome completo, CPF, Data de nascimento, Celular (opcional), "Paciente crônico".
- **Ficha**: nome, idade, telefone, selos, frase da RDC, "Registrar exame", "Próximos agendamentos", gráfico "Evolução · <exame> (<unidade>)" e "Histórico" com "Ver comprovante", "Editar" e "Excluir".

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | A busca ignora acentos e maiúsculas no nome e compara só os dígitos do CPF. |
| RN-2 | Não pode haver dois pacientes com o mesmo CPF. |
| RN-3 | No balcão o celular é opcional e aceita 10 ou 11 dígitos; a data de nascimento não pode ser futura. |
| RN-4 | Paciente de balcão fica "Sem conta" até criar a conta no app com o mesmo CPF e a mesma data de nascimento. |
| RN-5 | O gráfico mostra uma linha por exame, em ordem de data. |
| RN-6 | Idade calculada no horário de Brasília. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Busca sem resultado | "Nenhum paciente encontrado." |
| Validações | "Informe o nome completo." / "CPF inválido." / "Informe a data de nascimento." / "Celular incompleto." |
| CPF repetido | "Já existe um paciente com este CPF." |
| Cadastrou | "Paciente cadastrado." e abre a ficha |
| Sem agendamentos / sem exames | "Nenhum agendamento futuro." / "Nenhum exame registrado." |
| Excluir atendimento | Confirmação "Excluir este atendimento?" — "Esta ação não pode ser desfeita." |
