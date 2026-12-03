# Início e agendamento (paciente)

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-03
> **Origem**: `specs/001-paridade-lovable/spec.md`, `specs/002-experiencia-paciente/spec.md`

## Para que serve
O paciente vê seus próximos exames e últimos resultados e agenda um exame escolhendo dia e horário.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Paciente | Ver os próprios agendamentos e agendar para si | Cancelar ou remarcar; ver agendamentos de outros |

## O que a pessoa vê
- **Início** (mesmo desenho no celular e no computador, que só ganha colunas):
  - "Olá, <primeiro nome>" e "Que bom te ver por aqui.";
  - **bloco azul de destaque** "Agende seu exame na farmácia", com os exames ativos, o botão branco "Agendar exame" e, dentro dele, o próximo exame (dia, hora, exame e preparo) ou um convite para marcar o primeiro;
  - "Como funciona:" em etiquetas pequenas com ícone ("Escolha exame e horário", "Faça o exame na farmácia", "Veja seus resultados aqui");
  - "Exames disponíveis": cartões com categoria, nome, selo de preparo, preço e "Agendar" (lado a lado no computador, carrossel no celular);
  - "Meus resultados": até 3 resultados com selo e barra de referência, "Ver todos", a frase da RDC e "Leve este resultado ao seu médico.".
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
| RN-1 | Só aparecem exames ativos (hoje: Glicemia capilar, TSH e Vitamina D). |
| RN-2 | Dias de hoje até 14 dias à frente, de segunda a sábado. |
| RN-3 | Horários de 08:00 a 17:30, de 30 em 30 minutos; hoje, só os que ainda não passaram. |
| RN-4 | Um horário da loja tem no máximo um agendamento ativo (agendado ou realizado); faltas e cancelamentos liberam o horário. |
| RN-5 | O paciente não vê quem ocupou um horário, só que está indisponível. |
| RN-6 | As mesmas regras valem mesmo se alguém tentar agendar por fora da tela. |
| RN-7 | A loja faz um exame por vez: um horário ocupado por qualquer exame fica indisponível para todos. |
| RN-8 | No celular de 360 px, o botão "Agendar exame" aparece na primeira tela, sem rolar. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Carregando | "Carregando…" / "Carregando horários…" |
| Sem agendamentos | Convite para marcar o primeiro exame dentro do bloco de destaque |
| Carregando o Início | Blocos cinza no formato da tela |
| Dia sem horário | "Não há horários livres neste dia." |
| Outra pessoa pegou o horário | Volta à etapa 2 com "Este horário acabou de ser reservado. Escolha outro." |
| Outro erro ao agendar | "Não foi possível agendar. Tente novamente." |
| Falha de conexão | Mensagem e botão "Tentar de novo" |

## O que este módulo não faz
- Cancelar, remarcar, lembretes por WhatsApp/SMS.
