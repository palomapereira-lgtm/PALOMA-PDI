# Início e agendamento (paciente)

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
O paciente vê seus próximos exames e últimos resultados e agenda um exame escolhendo dia e horário.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Paciente | Ver os próprios agendamentos e agendar para si | Cancelar ou remarcar; ver agendamentos de outros |

## O que a pessoa vê
- **Início (celular)**: "Olá, <primeiro nome>", botão grande "Agendar exame", "Próximo agendamento", "Exames disponíveis" (cartões com categoria, nome, selo de preparo, preço e "Agendar"), "Meus resultados" (3 últimos) com a frase da RDC e "Como funciona" em 3 passos.
- **Início (computador)**: os 3 passos em cartões, exames em linhas e duas colunas, "Próximos agendamentos" (todos) e "Meus resultados" (3 últimos, frase da RDC e "Ver histórico completo").
- **Agendar exame**: 3 etapas ("1. Exame", "2. Dia e horário", "3. Confirmar") e a tela de sucesso "Exame agendado!".

## Fluxos principais
### Agendar
1. O paciente escolhe o exame (ou já chega com ele escolhido pelo botão "Agendar" do cartão).
2. Escolhe o dia (já vem marcado o primeiro com horário livre) e o horário.
3. Confere exame, data, horário, unidade, endereço e orientação de preparo e confirma.

**Resultado esperado**: "Exame agendado!" e o agendamento aparece em "Próximo agendamento".

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | Só aparecem exames ativos. |
| RN-2 | Dias de hoje até 14 dias à frente, de segunda a sábado. |
| RN-3 | Horários de 08:00 a 17:30, de 30 em 30 minutos; hoje, só os que ainda não passaram. |
| RN-4 | Um horário da loja tem no máximo um agendamento ativo (agendado ou realizado); faltas e cancelamentos liberam o horário. |
| RN-5 | O paciente não vê quem ocupou um horário, só que está indisponível. |
| RN-6 | As mesmas regras valem mesmo se alguém tentar agendar por fora da tela. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Carregando | "Carregando…" / "Carregando horários…" |
| Sem agendamentos | "Você ainda não tem exames agendados." |
| Dia sem horário | "Não há horários livres neste dia." |
| Outra pessoa pegou o horário | Volta à etapa 2 com "Este horário acabou de ser reservado. Escolha outro." |
| Outro erro ao agendar | "Não foi possível agendar. Tente novamente." |
| Falha de conexão | Mensagem e botão "Tentar de novo" |

## O que este módulo não faz
- Cancelar, remarcar, lembretes por WhatsApp/SMS.
