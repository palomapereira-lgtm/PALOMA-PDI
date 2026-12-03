# Plano de implementação: Experiência do paciente (spec 002)

**Pasta**: `specs/002-experiencia-paciente` | **Data**: 2026-12-03 | **Spec**: [spec.md](spec.md)

## Resumo

Acrescentar a faixa de referência aos exames, calcular no serviço central se cada resultado está abaixo, dentro ou acima dela, ativar Glicemia capilar e criar Vitamina D, e redesenhar as telas do paciente (Entrar, Início, Agendar, Meus resultados e Declaração) seguindo o novo guia `docs/ux/GUIA-UX-UI.md` e as imagens de proposta aprovadas em 03/12/2026. A área da farmácia muda só no necessário para mostrar os exames novos.

## Para quem lê

- **Escolhi**: guardar a referência no cadastro de cada exame e calcular "abaixo/dentro/acima" no serviço central. **Por quê**: o paciente, a Declaração e (depois) a farmácia mostram sempre a mesma resposta, e trocar um valor de referência vale para todas as telas de uma vez.
- **Escolhi**: refazer as telas do paciente em cima dos componentes que já existem, criando só a barra de referência e o selo como peças novas e reaproveitáveis. **Por quê**: a farmácia vai usar as mesmas peças na próxima etapa.
- **Escolhi**: atualizar também o link de demonstração com as melhorias. **Por quê**: é onde você e a gerente navegam enquanto o Podman não está liberado.

## Contexto técnico

Mesma stack da spec 001 (ver `specs/001-paridade-lovable/plan.md`): PostgreSQL 16 + Prisma, API Node 22 + Express + Zod, tela React 19 + Vite + Tailwind 4, Docker/Podman Compose. Nenhuma biblioteca nova.

## Desenho

### Banco (migration nova, só acrescenta)

`exames` ganha três colunas opcionais:

| Coluna | Tipo | Regra |
|---|---|---|
| `referencia_min` | numeric(12,4) NULL | junto com `referencia_max`: os dois ou nenhum (`CHECK`) |
| `referencia_max` | numeric(12,4) NULL | `referencia_min < referencia_max` |
| `referencia_nota` | text NULL | contexto curto: "Adultos", "Em jejum", "Grupos de risco" |

Exame sem referência continua funcionando como hoje (sem indicação). A faixa aceita para digitação (`faixa_min`/`faixa_max`) continua separada.

### Regra (função pura, com teste unitário)

`compararComReferencia(valor, min, max)` → `abaixo` | `dentro` | `acima` | `null` (sem referência). Valor igual ao limite = `dentro`. Fica em `backend/src/modules/exames/referencia.ts`.

### API (contrato acrescentado, nada removido)

- Todo exame devolvido ganha `referencia: { min, max, nota } | null`.
- Todo resultado devolvido ao paciente (`/me/atendimentos`, comprovante) e à farmácia (ficha, atendimento) ganha `referencia` (a do exame) e `indicacao: 'abaixo' | 'dentro' | 'acima' | null`.
- Detalhe em [contracts/api-delta.md](contracts/api-delta.md).

### Dados de demonstração

| Exame | Categoria | Unidade · casas | Aceita | Referência | Preço | Preparo |
|---|---|---|---|---|---|---|
| TSH | Tireoide | mUI/L · 2 | 0,01–100 | 0,40–4,50 · Adultos | R$ 40,00 | Sem jejum |
| Glicemia capilar | Diabetes | mg/dL · 0 | 20–600 | 70–99 · Adultos, em jejum | R$ 10,00 | Jejum de 8 horas |
| Vitamina D (25-OH) | Vitaminas | ng/mL · 1 | 3–150 | 30–100 · Grupos de risco | R$ 60,00 | Sem jejum |

Os três ficam ativos. Resultados novos no seed: Maria vitamina D 24,0 (abaixo); Ana glicemia 92 (dentro); José glicemia 112 (acima); Pedro vitamina D 34,5 (dentro). O TSH de 6,80 e 8,40 já existentes passam a aparecer como "acima".

### Telas (seguindo o guia de UX/UI e as imagens aprovadas)

| Tela | O que muda |
|---|---|
| Início | Bloco azul "Agende seu exame na farmácia" com o botão branco e o próximo exame dentro; "Como funciona" vira faixa de etiquetas pequenas; exames em cartões (3 lado a lado no computador, carrossel no celular); resultados com barra e selo (3 lado a lado no computador) |
| Meus resultados | Cada resultado com valor grande, selo, barra de referência e a nota; frase da RDC + "Leve este resultado ao seu médico." |
| Declaração | Linha "Referência: 0,40 a 4,50 mUI/L (Adultos)" e a indicação em texto |
| Agendar | Cartões dos 3 exames no mesmo estilo; etapas e horários com o acabamento do guia |
| Entrar / Criar conta | Acabamento do guia (hierarquia, espaçamento, botão principal de 48 px) |
| Farmácia | Só o necessário: os exames novos aparecem na lista, no registro e no gráfico da ficha (já funciona por exame) |

Peças novas em `components/ui/`: `BarraReferencia` (barra com faixa e marcador, posição calculada por função pura testada) e `SeloReferencia` (cor + ícone + texto). Tokens novos em `globals.css`: `ref-dentro`, `ref-dentro-foreground`, `ref-fora`, `ref-fora-foreground`.

### Demonstração

O serviço falso (`frontend/src/demo/`) recebe as mesmas mudanças (exames, referência, indicação, seed) e o link é republicado.

## Verificação da constituição

| Princípio | Situação |
|---|---|
| I. Spec Kit | ✅ spec aprovada; plano em aprovação |
| II. Docker | ✅ sem mudança de ambiente |
| III. Stack | ✅ nenhuma tecnologia nova |
| IV. Migration | ✅ migration nova, só acrescenta colunas opcionais |
| V. Dados protegidos | ✅ nenhum comando destrutivo; seed só recria dados fictícios |
| VII. Começar pequeno | ✅ ordem: referência + exames (serviço) → resultados na tela → Início → acabamento |
| IX. App fora do Golden Path | ✅ guia de UX/UI dentro da pasta do app |
| X. Documentação viva | ✅ funcional de "Início e agendamento" e "Resultados e declaração", PRD e CHANGELOG 0.2.0 ao fechar |

Mudança de premissa registrada: faixa de referência sem interpretação clínica (spec 002, "Premissas e decisões").

## Testes

- Unitário: `compararComReferencia` (abaixo, dentro, acima, limites, sem referência); posição do marcador na barra (valor fora da escala fica preso nas pontas).
- Integração: `/me/atendimentos` e comprovante trazem `referencia` e `indicacao` corretas para os três exames; os três exames aparecem em `/me/exames`; agendamento de glicemia e vitamina D.
- Navegação: Início e Meus resultados em 360 px e 1280 px comparados às imagens aprovadas; checklist do guia de UX/UI.
