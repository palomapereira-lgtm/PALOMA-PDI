import { describe, expect, it } from "vitest";
import { posicaoNaBarra, textoFaixa } from "./referencia";

describe("posicaoNaBarra", () => {
  it("coloca o valor dentro da faixa entre o começo e o fim dela", () => {
    const p = posicaoNaBarra(2.9, 0.4, 4.5);
    expect(p.marcador).toBeGreaterThan(p.inicioFaixa);
    expect(p.marcador).toBeLessThan(p.fimFaixa);
    expect(p.isNaPonta).toBe(false);
  });

  it("deixa folga dos dois lados e não começa a escala abaixo de zero", () => {
    // TSH 0,40–4,50: folga 2,05 → escala 0 a 6,55.
    const p = posicaoNaBarra(2.9, 0.4, 4.5);
    expect(p.inicioFaixa).toBe(6.1);
    expect(p.fimFaixa).toBe(68.7);
    expect(p.marcador).toBe(44.3);
  });

  it("mostra valor abaixo da faixa antes dela, ainda visível", () => {
    // Vitamina D 30–100: escala 0 a 135.
    const p = posicaoNaBarra(24, 30, 100);
    expect(p.marcador).toBeLessThan(p.inicioFaixa);
    expect(p.marcador).toBeGreaterThan(0);
    expect(p.isNaPonta).toBe(false);
  });

  it("mostra valor acima da faixa depois dela", () => {
    // Glicemia 70–99: escala 55,5 a 113,5.
    const p = posicaoNaBarra(112, 70, 99);
    expect(p.marcador).toBeGreaterThan(p.fimFaixa);
    expect(p.marcador).toBeLessThan(100);
  });

  it("prende nas pontas o valor fora da escala", () => {
    expect(posicaoNaBarra(8.4, 0.4, 4.5)).toMatchObject({ marcador: 100, isNaPonta: true });
    expect(posicaoNaBarra(20, 70, 99)).toMatchObject({ marcador: 0, isNaPonta: true });
  });

  it("valor igual ao limite fica exatamente no limite da faixa", () => {
    const p = posicaoNaBarra(4.5, 0.4, 4.5);
    expect(p.marcador).toBe(p.fimFaixa);
  });

  it("referência inválida não quebra a barra", () => {
    expect(posicaoNaBarra(5, 10, 10)).toEqual({ inicioFaixa: 0, fimFaixa: 100, marcador: 50, isNaPonta: false });
  });
});

describe("textoFaixa", () => {
  it("usa as casas que a API mandou e vírgula", () => {
    expect(textoFaixa({ min: "0.40", max: "4.50", nota: "Adultos" }, "mUI/L")).toBe("0,40 a 4,50 mUI/L");
    expect(textoFaixa({ min: "70", max: "99", nota: null }, "mg/dL")).toBe("70 a 99 mg/dL");
    expect(textoFaixa({ min: "30.0", max: "100.0", nota: null }, "ng/mL")).toBe("30,0 a 100,0 ng/mL");
  });
});
