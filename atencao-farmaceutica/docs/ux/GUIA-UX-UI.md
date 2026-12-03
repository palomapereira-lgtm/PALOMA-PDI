# Guia de UX/UI — Radar Saúde

> Vale para toda tela nova ou alterada deste app (paciente e farmácia). O Claude segue este guia sempre que mexer em tela (ver `CLAUDE.md` do projeto), junto com as skills de tela do Golden Path (`component-development` e `styling-tailwind`), que continuam valendo.
> **Origem**: pedido da gerência na revisão de 03/12/2026 (spec `002-experiencia-paciente`).

## 1. Princípios

1. **Uma ação principal por tela.** Ela é o elemento mais forte: maior, colorida, no topo (computador) ou ao alcance do polegar (celular). Tudo o mais é secundário.
2. **Primeiro o que a pessoa veio fazer.** No Início do paciente: agendar e ver o próximo exame. Na Agenda da farmácia: o próximo horário a atender.
3. **Explicar sem textão.** Frases curtas, verbo no começo ("Agendar exame", "Ver comprovante"). Ajuda e passo a passo ficam discretos, depois da ação.
4. **Saúde pede calma e clareza.** Nada de alarme visual. Status com cor **e** texto; nunca palavras de diagnóstico.
5. **Celular primeiro.** Desenhar para 360 px; o computador ganha colunas, não informação nova.
6. **Mesma peça, mesmo jeito.** Botões, cartões, selos e mensagens vêm dos componentes de `components/ui`; nada de estilos soltos.

## 2. Hierarquia visual

| Nível | Uso | Como fica |
|---|---|---|
| Destaque | A ação principal da tela (ex.: agendar) | Bloco com fundo da cor da marca (`brand`) ou cartão grande, título 20–24 px, botão grande (48 px de altura) |
| Conteúdo | O que a pessoa consulta (próximo exame, resultados, agenda) | Cartões brancos com sombra leve, título 16–20 px |
| Apoio | Passo a passo, dicas, rodapés | Texto 14 px na cor `muted-foreground`, ícones pequenos (16–20 px), sem fundo forte |
| Obrigatório | Frase da RDC 786, faixa de versão de teste | Sempre visível, legível, sem competir com a ação principal |

Regras:
- No máximo **um** bloco de destaque por tela.
- Números grandes (32 px ou mais) só para o que é medida: resultado do exame, indicadores do painel. **Nunca** para numerar passos.
- Espaço entre seções: 24–32 px no celular, 32–48 px no computador. Dentro de cartões: 16 px.

## 3. Cores

Identidade do CRM Radar, já definida em `frontend/src/styles/globals.css`. Usar só os nomes (tokens), nunca a cor crua.

| Papel | Token | Uso |
|---|---|---|
| Marca | `brand` (#006FF7) | Bloco de destaque, links, item ativo do menu |
| Ação | `primary` (#0091FF) | Botões principais |
| Texto | `foreground` (#061938) e `muted-foreground` | Títulos e corpo; textos de apoio |
| Fundo | `background`, `card`, `secondary` | Página, cartões, áreas suaves |
| Aviso | `warning` / `warning-foreground` | Faixa de versão de teste, falhas de conexão |

**Faixa de referência do resultado** (tokens novos da spec 002):

| Indicação | Cor | Texto obrigatório | Ícone |
|---|---|---|---|
| Dentro da referência | verde suave (`ref-dentro`) | "Dentro da referência" | marca de confere |
| Abaixo da referência | âmbar (`ref-fora`) | "Abaixo da referência" | seta para baixo |
| Acima da referência | âmbar (`ref-fora`) | "Acima da referência" | seta para cima |

- Abaixo e acima usam a **mesma** cor: o app não diz o que é "pior".
- **Nunca vermelho** para resultado de exame (vermelho só para erro do sistema e ações de excluir).
- Contraste mínimo 4,5:1 para texto (WCAG AA).

## 4. Tipografia

- Fonte **Inter** (400, 500, 700).
- Escala: 32 (título de página no computador) · 24 · 20 · 16 (corpo) · 14 (apoio) · 12 (rótulos e selos). Nada abaixo de 12 px.
- Títulos em frase normal (só a primeira letra maiúscula); nada em caixa alta, exceto a frase da RDC.
- Valores e horários com números alinhados (`tabular-nums`).

## 5. Componentes

- **Botão principal**: um por tela; 48 px de altura no celular; texto com verbo.
- **Cartões**: cantos de 12 px, sombra leve, 16 px de respiro interno.
- **Selos** (preparo, status): pílula pequena com texto; a cor nunca sozinha.
- **Resultado de exame**: nome do exame, data, valor grande com unidade, faixa de referência como barra horizontal com o marcador do valor e o selo da indicação.
- **Ícones**: biblioteca `lucide-react`, traço uniforme, 16–24 px, sempre com texto ao lado ou nome acessível.

## 6. Estados

Toda tela que carrega dados tem os quatro estados:

| Estado | Como mostrar |
|---|---|
| Carregando | Esqueleto (blocos cinza no formato do conteúdo) ou "Carregando…"; o layout não pula |
| Vazio | Frase que explica e oferece a próxima ação (ex.: "Você ainda não tem exames agendados." + "Agendar exame") |
| Erro | Mensagem simples + "Tentar de novo" |
| Sucesso | O conteúdo; depois de uma ação, aviso curto (toast) ou tela de confirmação |

## 7. Movimento

- Transições curtas (150–200 ms) só para dar retorno: pressionar botão, abrir diálogo, trocar etapa do agendamento.
- Nada piscando ou em loop. Respeitar "reduzir movimento" do sistema.

## 8. Acessibilidade

- Área de toque de pelo menos 44 × 44 px.
- Todo campo com rótulo visível; erro embaixo do campo, ligado a ele.
- Foco visível ao navegar pelo teclado; diálogos fecham com Esc.
- Imagens informativas com texto alternativo; ícones decorativos escondidos do leitor de tela.
- Gráficos com uma frase que resume o que mostram.

## 9. Textos (UX writing)

- Português do dia a dia, segunda pessoa ("seus resultados", "escolha o horário").
- Datas `dd/mm/aaaa`, horas `HH:mm`, dinheiro `R$ 0,00`.
- Mensagens de erro dizem o que fazer ("Escolha outro horário."), sem culpar a pessoa.
- Resultado de exame: só "abaixo", "dentro" ou "acima da referência"; sempre com a frase da RDC 786 e "Leve este resultado ao seu médico."

## 10. Checklist antes de entregar uma tela

- [ ] Existe uma única ação principal, e ela é o elemento mais forte da tela.
- [ ] No celular de 360 px, a ação principal aparece sem rolar e nada rola para o lado.
- [ ] Passo a passo e dicas estão discretos (nível "apoio").
- [ ] Cores só por token; status com cor **e** texto; nenhum vermelho em resultado de exame.
- [ ] Textos com 12 px ou mais; títulos em frase normal.
- [ ] Os quatro estados (carregando, vazio, erro, sucesso) estão desenhados.
- [ ] Toque ≥ 44 px, rótulos visíveis, foco visível, Esc fecha diálogos.
- [ ] Frase da RDC 786 presente onde há resultado; faixa "Versão de teste — dados fictícios" no topo.
- [ ] Conferido em 360 px e 1280 px, com prints.
