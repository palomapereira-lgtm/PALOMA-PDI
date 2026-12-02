/** Casas decimais do jeito que a API mandou ("2.90" → 2, "40" → 0). */
export function casasDoValor(valor: string): number {
  const [, decimais = ""] = valor.split(".");
  return decimais.length;
}
