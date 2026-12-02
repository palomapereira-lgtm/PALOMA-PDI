# Painel

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
O dono ou gerente acompanha quanto o serviço de exames movimenta.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Farmacêutico (inclui dono/gerente nesta versão) | Ver os indicadores | — |

## O que a pessoa vê
Filtros "Hoje", "7 dias", "30 dias" (padrão) e "Mês atual"; seis cartões e um gráfico de barras ("Exames realizados por dia" ou "por semana").

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | Períodos: Hoje; 7 dias = hoje e os 6 anteriores; 30 dias = hoje e os 29 anteriores; Mês atual = do dia 1 até hoje. |
| RN-2 | Exames realizados = atendimentos registrados no período. |
| RN-3 | Faturamento = soma dos valores cobrados; Ticket médio = faturamento ÷ exames (R$ 0,00 sem exames). |
| RN-4 | Pacientes atendidos = pacientes diferentes com atendimento no período. |
| RN-5 | Agendamentos = agendamentos do período que não foram cancelados. |
| RN-6 | Comparecimento = realizados ÷ agendamentos não cancelados que já passaram (dias anteriores, ou hoje até a hora atual); "—" quando não há base. |
| RN-7 | Gráfico por dia em Hoje e 7 dias; por blocos de 7 dias (a partir do início do período) em 30 dias e Mês atual. |

## Pontos a confirmar
- [ ] Metas de cada indicador (PRD §5).
