# Design System Farmarcas

Padrão visual de toda interface criada pelo Golden Path. Fonte: o Design System Farmarcas publicado em https://claude.ai/artifact/V9bdhxNoGgbsv2qiAbLEnJ.

A skill `frontend/react/skills/styling-tailwind/SKILL.md` aplica estas regras. Este arquivo diz **o que** a marca exige; a skill diz **como** escrever as classes.

## O que copiar para a aplicação

| Daqui | Para a aplicação | Para quê |
| --- | --- | --- |
| `globals.css` | `src/styles/globals.css` | Tokens do Tailwind (`@theme`), fonte e base do documento |
| `fonts/Rubik-*.ttf` | `public/fonts/` | Fonte da marca (6 pesos) |
| `brand/*.svg` | `public/brand/` | Logos, símbolo e grafismos oficiais |

Logo e grafismo entram por `<img src="/brand/logo.svg" alt="Farmarcas">`. Nunca redesenhe, recolora ou distorça um logo.

## Cores

A marca tem duas cores: **Laranja Farmarcas `#FF5510`** e **Preto Farmarcas `#050505`**, sobre branco. As demais (tons de hover, cinzas, status) foram derivadas pelo Design System e não são oficiais da marca.

| Token Tailwind | Valor | Uso |
| --- | --- | --- |
| `primary` | `#FF5510` | Botão principal, palavra de destaque, barra de card, um número de destaque |
| `primary-hover` / `primary-active` | `#E44405` / `#B93502` | Hover e clique do botão principal |
| `primary-subtle` | `#FFF2EC` | Fundo suave de destaque |
| `accent-text` | `#B93502` | Laranja em texto pequeno e links |
| `secondary` | `#050505` | Botão secundário, faixas escuras (hero, rodapé) |
| `foreground` | `#050505` | Texto principal |
| `muted-foreground` | `#514E4B` | Texto secundário |
| `background` / `subtle` / `muted` | `#FFFFFF` / `#FAF9F8` / `#F3F1EF` | Fundo da página / seções alternadas / áreas rebaixadas |
| `border` | `#E5E2DE` | Bordas finas e divisórias |
| `success` `warning` `destructive` `info` (+ `-subtle`) | ver `globals.css` | Estados; não são cores oficiais da marca |

Regras:

- **Laranja é destaque, não fundo de tela.** Uma tela com duas áreas laranja competindo está errada.
- Combinações aprovadas: preto sobre branco, branco sobre preto, branco sobre laranja, laranja sobre branco. Laranja sobre preto não se usa.
- **Sem degradê** em nenhum lugar.
- Fundos possíveis: branco, `subtle` (seções alternadas) e preto. Laranja sólido só em faixas de chamada (CTA).
- **Contraste:** branco sobre `#FF5510` dá 3,2:1, aceito só em botão e texto grande (24px ou mais, ou 19px em negrito). Texto laranja pequeno usa `text-accent-text`.

## Tipografia

Rubik em tudo (`font-sans`). Não existe segunda fonte.

| Papel | Classes |
| --- | --- |
| Display | `text-6xl font-black tracking-tight leading-none` |
| Título 1 / 2 | `text-4xl font-extrabold tracking-tight` / `text-3xl font-extrabold tracking-tight` |
| Título 3 / 4 | `text-2xl font-semibold` / `text-xl font-semibold` |
| Corpo | `text-base leading-relaxed` |
| Rótulo | `text-sm font-medium` |
| Sobretítulo | `text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground` |

- Pesos disponíveis: 300, 400, 500, 600, 800 e 900. **Não há 700** (`font-bold`): use `font-semibold` ou `font-extrabold`.
- Light (300) só em textos de 24px ou mais.
- Caixa normal em títulos e botões. Maiúsculas só no sobretítulo.

## Forma, sombra e movimento

| O quê | Classe |
| --- | --- |
| Controles pequenos | `rounded-sm` (4px) |
| Botões e campos | `rounded-md` (8px) |
| Cards | `rounded-lg` (12px) |
| Diálogos | `rounded-xl` (20px) |
| Chips e switches | `rounded-full` |
| Sombra de card | `shadow-sm`; card clicável no hover: `shadow-md` e `-translate-y-0.5` |
| Transição | `transition duration-150 ease-standard` (controles), `duration-200` (superfícies) |

- Card: fundo branco, `border border-border`, `rounded-lg`, `shadow-sm`, `p-6`. Para destacar, **barra laranja de 4px no topo** (nunca borda colorida na lateral).
- Botões e checkbox/radio usam borda de 2px; contêineres e campos, 1px.
- Foco: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`.
- Hover: botão cheio escurece um tom; botão contornado vira preto sólido; botão fantasma ganha `bg-muted`. Clique desce 1px (`active:translate-y-px`). **Sem** pulo, mola, zoom no hover ou parallax.
- Fundo de modal: `bg-scrim backdrop-blur-md`.

## Layout

Contêiner com `max-w-[1200px]`, margem lateral `px-8` (`lg:px-16`), texto corrido até `max-w-[720px]`, `gap` entre seções de 80px (`py-20`). Escala de espaçamento base 4px (a padrão do Tailwind).

## Texto da interface

- Português do Brasil, sempre. Evite inglês ("central de compras", não "hub").
- Fala com o dono da farmácia, no singular: "sua farmácia", "você".
- Frases curtas, números concretos em vez de adjetivos.
- Botões começam com verbo e dizem o que fazem: "Quero ser associado", "Salvar regra". Nunca "Clique aqui", "Enviar" ou "Saiba mais" sozinho.
- **Sem emoji** e sem exclamação.

## Ícones

A marca não tem ícones próprios. Use **Lucide** (`lucide-react`), traço 2px, tamanho 24px. O símbolo "A" não é ícone: só avatar, favicon ou marca d'água.

## Logos e grafismos (`brand/`)

| Arquivo | Quando usar |
| --- | --- |
| `logo.svg` | Logo principal sobre fundo claro |
| `logo-white.svg` | Sobre fundo preto |
| `logo-mono-black.svg` | Impressão ou fundo claro sem cor |
| `logo-lockup-orange.svg` / `logo-lockup-black.svg` | Bloco sólido laranja / preto com o logo |
| `symbol.svg` / `-white` / `-black` | Favicon, avatar, marca d'água |
| `asset-enfase.svg` ("A Ênfase") / `asset-seta.svg` ("A Seta") | Decoração grande (250–650px), saindo pelo canto, 10–28% de opacidade ou 100% como peça de destaque. Nunca pequeno, nunca no meio do texto, nunca clicável |

## Pendências da marca

- O arquivo oficial de cores (`cores_principais_farmarcas.ai`) não foi enviado ao Design System. Só laranja e preto são confirmados; os demais tons são derivados.
- Não há fotos nem ícones oficiais.
