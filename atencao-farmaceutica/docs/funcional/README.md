# Documentação funcional — Atenção Farmacêutica

Descreve o que o produto faz hoje, em linguagem de negócio. Para o porquê e o escopo geral, veja o [PRD](../PRD.md). Para o histórico de mudanças, veja o [CHANGELOG](../../CHANGELOG.md).

| Módulo | O que cobre | Status | Última revisão |
|---|---|---|---|
| — | Os módulos (Conta e acesso, Agendamento, Agenda e atendimento, Pacientes, Resultados e declaração, Painel, Divulgar) são criados quando a spec `001-paridade-lovable` for entregue. Até lá, o comportamento de referência está em [`referencia/LOVABLE.md`](../../referencia/LOVABLE.md). | Planejado | 2026-12-02 |

## Como manter
- Toda funcionalidade nova ou alterada atualiza o módulo correspondente (ou cria um novo) antes de ser considerada pronta.
- Cada módulo usa o modelo `FUNCIONAL.md` do Golden Path.
