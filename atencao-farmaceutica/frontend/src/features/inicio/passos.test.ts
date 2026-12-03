import { describe, expect, it } from "vitest";
import { listaDeExames } from "./passos";

describe("listaDeExames", () => {
  it("junta os nomes com vírgula e 'e'", () => {
    expect(listaDeExames(["TSH", "Glicemia capilar", "Vitamina D"])).toBe("TSH, Glicemia capilar e Vitamina D.");
    expect(listaDeExames(["TSH", "Vitamina D"])).toBe("TSH e Vitamina D.");
    expect(listaDeExames(["TSH"])).toBe("TSH.");
    expect(listaDeExames([])).toBe("");
  });
});
