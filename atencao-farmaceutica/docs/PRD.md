# PRD — Atenção Farmacêutica (app Radar Saúde)

> **Status**: Em evolução
> **Responsável**: Paloma Pereira (PO Sênior, Farmarcas)
> **Última revisão**: 2026-12-03
> **Versão do produto**: 0.2.0 (rodando no ambiente local com dados fictícios; o protótipo segue no Lovable)

## 1. Problema
A farmácia oferece exames rápidos (como o TSH, da tireoide), mas o agendamento, o registro do resultado e o acompanhamento do paciente acontecem de forma solta: o paciente não tem onde marcar horário nem ver seu histórico, e o dono da loja não enxerga quanto o serviço gera. Além disso, a RDC 786/2023 exige avisos e uma declaração do serviço farmacêutico para cada atendimento.

## 2. Objetivo
Dar à farmácia um app simples para o ciclo completo do exame — o paciente agenda e vê seus resultados, o farmacêutico atende e registra, o dono acompanha os números e divulga o serviço — começando por uma loja de demonstração com dados fictícios.

## 3. Quem usa
| Perfil | O que precisa fazer | O que NÃO pode fazer |
|---|---|---|
| Paciente | Criar a conta (com o código da farmácia), agendar exame, ver seus resultados e imprimir a declaração | Ver dados de outros pacientes; cancelar ou remarcar pelo app (nesta versão); ver valor cobrado |
| Farmacêutico | Ver a agenda, registrar resultado, marcar falta/cancelar, cadastrar pacientes no balcão, ver fichas | — (acesso total à loja) |
| Dono / gerente | Ver o painel de indicadores e divulgar o serviço (link, QR Code, cartaz) | — Nesta versão usa o mesmo acesso do farmacêutico |

## 4. Escopo
### Dentro do escopo (v1)
- Entrar e criar conta do paciente (CPF + senha + código de cadastro da farmácia).
- Agendamento em 3 passos, com regra de horários e sem dois agendamentos no mesmo horário.
- Agenda do dia, registro e edição de resultado, falta e cancelamento.
- Pacientes: busca, cadastro de balcão, ficha com gráfico de evolução.
- Meus resultados e Declaração de Serviço Farmacêutico imprimível.
- Painel de indicadores e tela Divulgar.
- Frase obrigatória da RDC 786 e faixa "Versão de teste — dados fictícios".

### Fora do escopo
- Dados reais de pacientes — exige LGPD completa antes (base legal, consentimento, logs, retenção).
- Várias lojas e várias bandeiras — o modelo já prevê, mas fica para a v2.
- Recuperação de senha, lembretes por WhatsApp/SMS, cancelamento/remarcação pelo paciente.
- Integração com CRM Radar, ERP ou PDV.
- Interpretação clínica do resultado ("normal/alterado", diagnóstico). A partir da spec 002 o app mostra só se o valor está abaixo, dentro ou acima da faixa de referência.
- Publicação na AWS — depende das decisões do time de tecnologia [A CONFIRMAR].

## 5. Como medimos sucesso
| Métrica | Como é medida | Meta |
|---|---|---|
| Exames realizados por loja | Painel do app | [A CONFIRMAR] |
| Comparecimento (realizados ÷ agendados já passados) | Painel do app | [A CONFIRMAR] |
| Faturamento e ticket médio do serviço | Painel do app | [A CONFIRMAR] |
| Pacientes que voltam a fazer o exame | Ficha / histórico | [A CONFIRMAR] |

## 6. Integrações e dependências
- **RDC 786/2023 (Anvisa)**: frase obrigatória e Declaração de Serviço Farmacêutico. Para uso real: contrato com laboratório supervisor, guarda de registros por 5 anos, rastreabilidade do lote, alvará e CNES.
- **Time de tecnologia da Farmarcas**: definição de login corporativo, hospedagem, domínio e observabilidade [A CONFIRMAR].
- **CRM Radar**: identidade visual (e, no futuro, integração).
- **Protótipo no Lovable**: referência de telas e regras até a troca ser validada.

## 7. Funcionalidades
| Funcionalidade | Status | Documento funcional | Spec |
|---|---|---|---|
| Conta e acesso | No ar (local) | [funcional/conta-e-acesso.md](funcional/conta-e-acesso.md) | `specs/001-paridade-lovable/` |
| Início e agendamento | No ar (local) | [funcional/agendamento.md](funcional/agendamento.md) | `specs/001-paridade-lovable/` |
| Agenda e registro de resultado | No ar (local) | [funcional/agenda-e-atendimento.md](funcional/agenda-e-atendimento.md) | `specs/001-paridade-lovable/` |
| Meus resultados e Declaração | No ar (local) | [funcional/resultados-e-declaracao.md](funcional/resultados-e-declaracao.md) | `specs/001-paridade-lovable/` |
| Pacientes e ficha | No ar (local) | [funcional/pacientes.md](funcional/pacientes.md) | `specs/001-paridade-lovable/` |
| Painel | No ar (local) | [funcional/painel.md](funcional/painel.md) | `specs/001-paridade-lovable/` |
| Divulgar | No ar (local) | [funcional/divulgar.md](funcional/divulgar.md) | `specs/001-paridade-lovable/` |
| Experiência do paciente: agendar em destaque, resultado com referência, glicemia e vitamina D | No ar (local e link de demonstração) | [funcional/agendamento.md](funcional/agendamento.md), [funcional/resultados-e-declaracao.md](funcional/resultados-e-declaracao.md) | `specs/002-experiencia-paciente/` |

## 8. Perguntas em aberto
- [ ] Valores de referência de TSH, glicemia e vitamina D validados com farmacêutico ou laboratório.
- [x] Nome nas telas: continua "Radar Saúde" (decidido em 02/12/2026).
- [ ] Lista de ajustes do Pedido C (testes da v1).
- [ ] Texto de orientação de preparo e preço fictício validados com farmacêutico.
- [ ] Logo da bandeira na versão 209×81 px e versão grande (SVG ou PNG ≥ 600 px) para o cartaz.
- [ ] Respostas do time de tecnologia (§11 do handoff): login corporativo, hospedagem, domínio, segredos, observabilidade, dono técnico.
