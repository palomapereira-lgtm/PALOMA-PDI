import { describe, expect, it } from "vitest";
import { casasDoValor } from "./casasDoValor";

describe("casasDoValor", () => {
  it("conta as casas depois do ponto", () => {
    expect(casasDoValor("2.90")).toBe(2);
    expect(casasDoValor("5.1")).toBe(1);
    expect(casasDoValor("40")).toBe(0);
  });
});
