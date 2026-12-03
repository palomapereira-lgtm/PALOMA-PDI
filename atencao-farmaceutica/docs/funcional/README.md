# Documentação funcional — Atenção Farmacêutica (Radar Saúde)

Descreve o que o produto faz hoje, em linguagem de negócio. Para o porquê e o escopo geral, veja o [PRD](../PRD.md). Para o histórico de mudanças, veja o [CHANGELOG](../../CHANGELOG.md).

| Módulo | O que cobre | Status | Última revisão |
|---|---|---|---|
| [conta-e-acesso.md](conta-e-acesso.md) | Entrar, criar conta, sair, quem acessa o quê | No ar | 2026-12-02 |
| [agendamento.md](agendamento.md) | Início do paciente e agendamento em 3 etapas | No ar | 2026-12-03 |
| [agenda-e-atendimento.md](agenda-e-atendimento.md) | Agenda do dia, registrar/editar/excluir resultado, falta e cancelamento | No ar | 2026-12-02 |
| [resultados-e-declaracao.md](resultados-e-declaracao.md) | Meus resultados (com faixa de referência) e Declaração de Serviço Farmacêutico | No ar | 2026-12-03 |
| [pacientes.md](pacientes.md) | Busca, cadastro de balcão, ficha e gráfico de evolução | No ar | 2026-12-02 |
| [painel.md](painel.md) | Indicadores do período | No ar | 2026-12-02 |
| [divulgar.md](divulgar.md) | Link, QR Code, cartaz e texto para redes | No ar | 2026-12-02 |

"No ar" aqui significa rodando no ambiente local (Docker), com dados fictícios. Publicação na AWS depende do time de tecnologia.

## Como manter
- Toda funcionalidade nova ou alterada atualiza o módulo correspondente (ou cria um novo) antes de ser considerada pronta.
- Cada módulo usa o modelo `FUNCIONAL.md` do Golden Path.
