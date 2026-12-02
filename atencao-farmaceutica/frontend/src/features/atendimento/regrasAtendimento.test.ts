import { describe, expect, it } from "vitest";
import {
  camposIniciaisNovo,
  corpoDoAtendimento,
  dicaDoResultado,
  lerNumero,
  paraCampoDataHora,
  resultadoParaCampo,
  validarAtendimento,
} from "./regrasAtendimento";
import type { Exame } from "./types";

const tsh: Exame = {
  id: "tsh",
  nome: "TSH",
  categoria: "Tireoide",
  unidade: "mUI/L",
  casasDecimais: 2,
  faixaMin: "0.01",
  faixaMax: "100.00",
  precoPadrao: "40.00",
  seloPreparo: "Sem jejum",
  orientacao: null,
  ativo: true,
};

describe("regras do atendimento", () => {
  it("lê número com vírgula e com milhar", () => {
    expect(lerNumero("2,9")).toBe(2.9);
    expect(lerNumero("1.234,5")).toBe(1234.5);
    expect(lerNumero("")).toBeNaN();
  });

  it("converte instante UTC para o campo em Brasília", () => {
    expect(paraCampoDataHora("2026-12-02T11:00:00.000Z")).toBe("2026-12-02T08:00");
  });

  it("monta a dica e o resultado no campo", () => {
    expect(dicaDoResultado(tsh)).toBe("2 casa(s) decimal(is) · entre 0,01 e 100,00");
    expect(resultadoParaCampo("2.9", 2)).toBe("2,90");
  });

  it("valida faixa, data futura e valor", () => {
    const erros = validarAtendimento(
      { exameId: "tsh", quando: "2026-12-02T10:01", resultado: "200", valor: "", observacao: "" },
      tsh,
      "2026-12-02T10:00",
    );
    expect(erros).toEqual({
      resultado: "O resultado deve estar entre 0,01 e 100,00 mUI/L.",
      quando: "A data e hora não podem ser no futuro.",
      valor: "Informe um valor igual ou maior que zero.",
    });
    expect(validarAtendimento({ exameId: "", quando: "", resultado: "", valor: "1", observacao: "" }, undefined, "x"))
      .toMatchObject({ exameId: "Escolha o exame." });
  });

  it("arredonda o resultado nas casas do exame e manda o fuso de Brasília", () => {
    const corpo = corpoDoAtendimento(
      { exameId: "tsh", quando: "2026-12-02T08:00", resultado: "2,906", valor: "40,00", observacao: "  " },
      tsh,
    );
    expect(corpo).toEqual({
      exameId: "tsh",
      realizadoEm: "2026-12-02T08:00:00-03:00",
      valorResultado: "2.91",
      valorCobrado: "40.00",
      observacao: null,
    });
  });

  it("usa o horário do agendamento, mas nunca depois de agora", () => {
    const agendamento = { data: "2026-12-02", hora: "14:00", exame: { id: "tsh" } };
    expect(camposIniciaisNovo([tsh], agendamento, "2026-12-02T10:00").quando).toBe("2026-12-02T10:00");
    expect(camposIniciaisNovo([tsh], agendamento, "2026-12-02T15:00")).toMatchObject({
      quando: "2026-12-02T14:00",
      valor: "40,00",
      exameId: "tsh",
    });
  });
});
