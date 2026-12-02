import type { Loja } from "./types";

/** "Rua Exemplo, 100 · Cidade Exemplo/SP" */
export function enderecoDaLoja(loja: Pick<Loja, "endereco" | "cidade" | "uf">): string {
  return `${loja.endereco} · ${loja.cidade}/${loja.uf}`;
}
