# Agenda e registro de resultado (farmácia)

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
O farmacêutico acompanha os horários do dia e registra o resultado de cada exame.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Farmacêutico | Ver qualquer dia, registrar/editar/excluir resultado, marcar falta e cancelar | Criar agendamento pela tela |

## O que a pessoa vê
- **Agenda**: "Agenda · <dia da semana>, dd/mm", botões de dia anterior, "Hoje", próximo dia e escolher data; contadores "Agendados", "Realizados", "Não compareceram"; os 20 horários com nome do paciente (link para a ficha), exame e situação; "Livre" quando não há agendamento ativo; cancelados aparecem riscados.
- Em cada agendamento "Agendado": "Registrar resultado", "Faltou" e "Cancelar".
- **Registrar resultado / Editar atendimento**: paciente, exame (travado quando vem da agenda), data e hora, resultado em destaque com a unidade e a faixa aceita, valor cobrado, observação (até 500 caracteres) e a frase da RDC.

## Fluxos principais
### Registrar a partir da agenda
1. O farmacêutico clica em "Registrar resultado".
2. Preenche o resultado (data/hora e valor já vêm sugeridos) e salva.
3. Volta para a agenda do mesmo dia, com o agendamento como "Realizado".

**Resultado esperado**: o paciente passa a ver o resultado em "Meus resultados".

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | O resultado precisa estar dentro da faixa do exame (só contra erro de digitação) e é arredondado às casas decimais do exame. |
| RN-2 | Data e hora não podem ser no futuro; vêm sugeridas com o horário do agendamento, nunca depois de agora. |
| RN-3 | Valor cobrado maior ou igual a zero; vem sugerido com o preço do exame. |
| RN-4 | Registrar a partir de um agendamento marca o agendamento como "Realizado" no mesmo momento. |
| RN-5 | Excluir um atendimento volta o agendamento para "Agendado". |
| RN-6 | "Faltou" e "Cancelar" só valem para agendamentos "Agendado"; cancelar libera o horário. |
| RN-7 | Também é possível registrar exame sem agendamento, pela ficha do paciente. |
| RN-8 | Não há interpretação clínica (nada de "normal" ou "alterado"). |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Sem exame / sem resultado | "Escolha o exame." / "Informe o resultado." |
| Fora da faixa | "O resultado deve estar entre 0,01 e 100,00 mUI/L." (valores do exame) |
| Data futura | "A data e hora não podem ser no futuro." |
| Valor inválido | "Informe um valor igual ou maior que zero." |
| Salvou | "Resultado registrado." / "Atendimento atualizado." |
| Falta / cancelamento | "Marcado como não compareceu." / confirmação "Cancelar este agendamento?" e "Agendamento cancelado. Horário liberado." |

## O que este módulo não faz
- Agendar pelo paciente, rastrear lote do teste (RDC 786, v2), assinatura digital.
