/** Decimal do banco (Prisma) → texto com casas fixas, sem perder precisão (research.md R10). */
export const decimalParaTexto = (valor: { toFixed: (casas: number) => string }, casas = 2) =>
  valor.toFixed(casas);
