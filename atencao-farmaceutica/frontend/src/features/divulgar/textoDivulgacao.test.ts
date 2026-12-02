import { describe, expect, it } from "vitest";
import { textoDivulgacao } from "./textoDivulgacao";

describe("textoDivulgacao", () => {
  it("monta o texto com o código de cadastro", () => {
    expect(textoDivulgacao("Farmácia Super Popular", "https://exemplo/", "SUPER-1")).toBe(
      "Agora você pode agendar seus exames aqui na Farmácia Super Popular pelo celular: https://exemplo/ Código de cadastro: SUPER-1",
    );
  });

  it("omite o código quando a loja não tem", () => {
    expect(textoDivulgacao("Loja", "https://exemplo/", null)).toBe(
      "Agora você pode agendar seus exames aqui na Loja pelo celular: https://exemplo/",
    );
  });
});
