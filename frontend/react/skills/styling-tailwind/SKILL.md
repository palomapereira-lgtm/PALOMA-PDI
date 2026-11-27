---
name: styling-tailwind
description: >-
  Define tokens, classes Tailwind e variantes visuais do frontend React.
  Use ao estilizar página, layout ou componente, ao escrever className, ou ao
  criar um primitivo de UI com cor, espaçamento, tipografia ou variante.
---

# Estilização com Tailwind

Esta skill cobre o visual. Estrutura, props, estado e acessibilidade ficam em `frontend/react/skills/component-development/SKILL.md`. Leia aquela skill antes desta quando a tarefa também cria ou altera o componente.

Padrão do repositório: Tailwind 4, configuração no CSS, tokens semânticos. Classes de cor e raio saem desses tokens.

## Quando aplicar

Leia esta skill antes de:

- escrever ou alterar `className`;
- definir cor, espaçamento, tipografia, raio, sombra ou breakpoint;
- criar ou ajustar um primitivo em `components/ui/` ou um layout em `components/layout/`;
- revisar `style` inline, CSS por componente ou `@apply` fora do CSS global.

## Passos obrigatórios

1. Confirme o tipo do componente na skill `component-development` (página, feature, UI ou layout).
2. Use um token semântico já definido. Token novo entra em `@theme` antes de aparecer no JSX.
3. Monte classes condicionais com `cn`.
4. Variante visual (`variant`, `size`) existe só no primitivo de UI, mapeada para classes no mesmo arquivo.
5. Estado interativo usa variante Tailwind (`hover:`, `focus-visible:`, `disabled:`, `aria-invalid:`).
6. Layout nasce no breakpoint menor e ganha `sm:`, `md:` e `lg:` quando a região muda.
7. Percorra o checklist antes de encerrar.

## Onde o estilo vive

```text
src/styles/globals.css    # @import "tailwindcss" e @theme
src/lib/cn.ts             # clsx + tailwind-merge
```

- Classes ficam no JSX do componente.
- Sem arquivo CSS por componente.
- Sem `style` para cor, espaçamento, tipografia ou layout.
- `@apply` só em `globals.css`, para base do documento (`body`). Componente não usa `@apply`.
- Dependências: `tailwindcss`, `clsx`, `tailwind-merge`.

`src/lib/cn.ts`:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

## Tokens

O visual padrão é o **Design System Farmarcas**. Antes de estilizar, leia `frontend/design-system/DESIGN-SYSTEM.md` (cores, tipografia, forma, texto da interface e logos).

Na aplicação nova, copie:

- `frontend/design-system/globals.css` para `src/styles/globals.css`;
- `frontend/design-system/fonts/` para `public/fonts/`;
- `frontend/design-system/brand/` para `public/brand/`.

Valores de cor, raio, sombra e fonte existem só em `src/styles/globals.css`. Componente usa o nome semântico, nunca a escala crua (`bg-white`, `text-gray-500`, `bg-orange-500`) nem hex no JSX.

Trecho do `@theme` (o arquivo completo está em `frontend/design-system/globals.css`):

```css
@theme {
  --font-sans: "Rubik", "Helvetica Neue", Arial, sans-serif;
  --color-background: #ffffff;
  --color-foreground: #050505;
  --color-primary: #ff5510;
  --color-primary-foreground: #ffffff;
  --color-muted: #f3f1ef;
  --color-muted-foreground: #514e4b;
  --color-destructive: #d92d20;
  --color-destructive-foreground: #ffffff;
  --color-border: #e5e2de;
  --color-ring: #ff5510;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}
```

Nomes obrigatórios: `background`, `foreground`, `primary`, `primary-foreground`, `muted`, `muted-foreground`, `destructive`, `destructive-foreground`, `border`, `ring`, `radius-sm`, `radius-md`, `radius-lg`.

Extensões da marca já definidas: `primary-hover`, `primary-active`, `primary-subtle`, `accent-text`, `secondary`, `secondary-hover`, `secondary-foreground`, `subtle`, `border-strong`, `success`, `warning`, `info` (cada um com `-subtle`), `destructive-subtle`, `scrim`, `radius-xl`, `shadow-xs` a `shadow-lg`, `shadow-accent`, `ease-standard`.

No JSX: `bg-background`, `text-foreground`, `bg-primary`, `hover:bg-primary-hover`, `text-primary-foreground`, `bg-muted`, `text-accent-text`, `text-destructive`, `border-border`, `outline-ring`, `rounded-md`.

Espaçamento e tamanho de texto usam a escala padrão do Tailwind (`gap-2`, `p-4`, `text-sm`). Valor arbitrário (`p-[13px]`, `text-[#112233]`) só entra se o token não existir e o valor for único daquele caso. Cor nova é token novo, não arbitrário.

Regras da marca que afetam classe:

- Rubik não tem peso 700: use `font-semibold` (600) ou `font-extrabold` (800), nunca `font-bold`.
- Sem degradê (`bg-gradient-*`), sem `hover:scale-*`, sem borda colorida só na lateral do card.
- Texto laranja pequeno usa `text-accent-text`; `text-primary` só em texto de 24px ou mais.

Tema escuro, quando existir, redefine os mesmos tokens. O componente continua com `bg-background`.

## Primitivos visuais

O desenho recorrente mora em `components/ui/`. Feature e página consomem o primitivo; não copiam a string de classes.

| Papel | Componente | Dono das classes |
| --- | --- | --- |
| Ação | `Button` | `components/ui/Button.tsx` |
| Campo de texto | `TextField` | `components/ui/TextField.tsx` |
| Estado de domínio | `StatusBadge` | `components/ui/StatusBadge.tsx` |
| Casca da página | layout em `components/layout/` | o próprio layout |

Crie o primitivo na primeira tela que precisar do papel. A segunda tela importa o mesmo arquivo.

`className` no primitivo serve para ajuste de layout do pai (`w-full`, `mt-4`), passado por `cn` no fim. Recolorir o primitivo por `className` no caller indica variante que falta no mapa.

## Variantes

Mapa de classes no primitivo. `variant` e `size` são uniões de strings, com default.

```tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const buttonVariant = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary-hover",
  outline: "border-border-strong text-foreground hover:bg-secondary hover:text-secondary-foreground",
  ghost: "text-foreground hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
} as const;

type ButtonProps = {
  variant?: keyof typeof buttonVariant;
  className?: string;
  children: ReactNode;
};

export function Button({ variant = "primary", className, children }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-transparent px-5 py-2.5",
        "text-base font-semibold leading-none",
        "transition duration-150 ease-standard active:translate-y-px",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground",
        buttonVariant[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}
```

Ordem dentro do `cn`: layout, espaçamento, tipografia, cor, borda, estado, variante, `className` do pai.

## Layout responsivo

- Classe sem prefixo vale para o viewport menor.
- `sm:`, `md:` e `lg:` só onde o arranjo muda.
- Região de página usa `flex` ou `grid` com `gap` da escala.
- Largura fixa só em peça que tem medida real (ícone, avatar, sidebar fechada). Conteúdo flui com `min-w-0` e `max-w-*`.

## Estado visual

- Foco com `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring` (contorno laranja de 2px). Não remova o contorno sem substituto.
- `disabled` no elemento e classes `disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground`.
- Erro de campo com `aria-invalid:` no controle e `text-destructive` na mensagem.
- Cor acompanha texto ou ícone. O significado não fica só na cor.
- Carregando, vazio e erro, definidos na skill de componentes, usam os tokens `muted` e `destructive`. Não crie cor avulsa para esses estados.

## Checklist de conclusão

- [ ] Cores, raios e fonte vêm dos tokens de `@theme` do Design System Farmarcas.
- [ ] Logo e grafismos vêm de `public/brand/`, sem redesenhar nem recolorir.
- [ ] Sem degradê, sem `font-bold`, sem emoji; laranja usado como destaque, não como fundo de tela.
- [ ] Não há `style` inline nem CSS de componente para layout ou cor.
- [ ] Classes condicionais passam por `cn`.
- [ ] `variant` e `size` estão no primitivo de UI, não na feature.
- [ ] Feature não reimplementa botão, campo, badge ou casca com classes copiadas.
- [ ] Foco visível, disabled e erro usam as variantes acima.
- [ ] Responsivo é mobile-first, sem largura fixa em conteúdo fluido.

## Limites desta skill

- Pasta, props, estado, hook e semântica HTML: `frontend/react/skills/component-development/SKILL.md`.
- Esta skill não escolhe biblioteca de componentes pronta. O primitivo do repositório é o dono do visual.
