# Tarefas: Experiência do paciente (spec 002)

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [contracts/api-delta.md](contracts/api-delta.md), guia `docs/ux/GUIA-UX-UI.md`, imagens de proposta aprovadas em 03/12/2026.
**Aprovação**: plano e construção aprovados pela Paloma em 03/12/2026 ("pode aplicar").

## Fase 1: Serviço central

- [ ] T001 Migration que acrescenta `referencia_min`, `referencia_max`, `referencia_nota` em `exames` com CHECKs, em `backend/prisma/`
- [ ] T002 [P] Teste + função `compararComReferencia` em `backend/src/modules/exames/referencia.ts`
- [ ] T003 `referencia` nos exames e `referencia` + `indicacao` nos resultados (paciente, comprovante, ficha, atendimento) em `backend/src/modules/`
- [ ] T004 Seed: TSH, Glicemia capilar (ativa) e Vitamina D com referência; resultados novos de glicemia e vitamina D em `backend/src/seed/recarregar.ts`
- [ ] T005 Testes de integração dos campos novos e do agendamento dos exames novos

## Fase 2: Telas do paciente

- [ ] T006 [P] Tokens `ref-dentro`/`ref-fora` e peças `BarraReferencia` (com teste da posição) e `SeloReferencia` em `frontend/src/components/ui/`
- [ ] T007 Início no layout aprovado (bloco de agendar com próximo exame, "Como funciona" discreto, cartões de exame, resultados com barra) em `frontend/src/features/inicio/`
- [ ] T008 Meus resultados com barra, selo e orientação; Declaração com a referência em `frontend/src/features/resultados/` e `features/comprovante/`
- [ ] T009 Agendar, Entrar e Criar conta com o acabamento do guia de UX/UI
- [ ] T010 Farmácia: exames novos no registro, na lista e no gráfico (só conferir e ajustar o necessário)

## Fase 3: Demonstração, verificação e documentação

- [ ] T011 Serviço falso da demonstração com referência, indicação e os exames novos; `npm run build:demo` e republicar o link
- [ ] T012 Testes, tipos, build; navegação em 360 px e 1280 px; checklist do guia de UX/UI
- [ ] T013 Funcional (Início e agendamento; Resultados e declaração), PRD e CHANGELOG 0.2.0
