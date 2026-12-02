import { describe, expect, it } from "vitest";
import {
  HORARIOS,
  cpfOculto,
  cpfValido,
  diaSemanaCurto,
  diaSemanaLongo,
  formatarData,
  formatarDataHora,
  formatarHora,
  formatarMoeda,
  formatarValor,
  hojeEmBrasilia,
  idade,
  mascaraCelular,
  mascaraCpf,
  mesCurto,
  partesEmBrasilia,
  somarDias,
  somenteDigitos,
} from "./formato";

describe("somenteDigitos", () => {
  it("remove tudo que não é número", () => {
    expect(somenteDigitos("123.456.789-09")).toBe("12345678909");
    expect(somenteDigitos("(11) 98765-0001")).toBe("11987650001");
  });
});

describe("mascaraCpf", () => {
  it("formata o CPF completo", () => {
    expect(mascaraCpf("12345678909")).toBe("123.456.789-09");
  });
  it("formata enquanto a pessoa digita", () => {
    expect(mascaraCpf("123")).toBe("123");
    expect(mascaraCpf("1234")).toBe("123.4");
    expect(mascaraCpf("1234567")).toBe("123.456.7");
    expect(mascaraCpf("1234567890")).toBe("123.456.789-0");
  });
  it("ignora dígitos além do 11º e letras", () => {
    expect(mascaraCpf("123a456b78909999")).toBe("123.456.789-09");
  });
});

describe("cpfOculto", () => {
  it("mostra só os dígitos 4 a 9", () => {
    expect(cpfOculto("12345678909")).toBe("***.456.789-**");
  });
});

describe("mascaraCelular", () => {
  it("formata celular com 11 dígitos", () => {
    expect(mascaraCelular("11987650001")).toBe("(11) 98765-0001");
  });
  it("formata telefone com 10 dígitos", () => {
    expect(mascaraCelular("1132650001")).toBe("(11) 3265-0001");
  });
  it("formata enquanto a pessoa digita", () => {
    expect(mascaraCelular("")).toBe("");
    expect(mascaraCelular("1")).toBe("(1");
    expect(mascaraCelular("119")).toBe("(11) 9");
  });
});

describe("cpfValido", () => {
  it("aceita CPFs válidos do seed", () => {
    for (const cpf of ["12345678909", "98765432100", "52998224725", "11144477735", "39053344705"]) {
      expect(cpfValido(cpf)).toBe(true);
    }
    expect(cpfValido("123.456.789-09")).toBe(true);
  });
  it("recusa dígito verificador errado, tamanho errado e números repetidos", () => {
    expect(cpfValido("12345678900")).toBe(false);
    expect(cpfValido("1234567890")).toBe(false);
    expect(cpfValido("11111111111")).toBe(false);
  });
});

describe("datas e horas", () => {
  it("formata data simples", () => {
    expect(formatarData("2026-12-02")).toBe("02/12/2026");
  });
  it("formata instante no horário de Brasília", () => {
    // 01:30 UTC do dia 3 = 22:30 do dia 2 em Brasília
    expect(formatarData("2026-12-03T01:30:00.000Z")).toBe("02/12/2026");
    expect(formatarHora("2026-12-03T01:30:00.000Z")).toBe("22:30");
    expect(formatarDataHora("2026-12-03T01:30:00.000Z")).toBe("02/12/2026 às 22:30");
    expect(formatarDataHora("2026-12-03T01:30:00.000Z", " ")).toBe("02/12/2026 22:30");
  });
  it("corta a hora em HH:mm", () => {
    expect(formatarHora("08:30:00")).toBe("08:30");
    expect(formatarHora("17:30")).toBe("17:30");
  });
  it("calcula hoje e agora em Brasília", () => {
    const instante = new Date("2026-12-03T02:15:00Z");
    expect(hojeEmBrasilia(instante)).toBe("2026-12-02");
    expect(partesEmBrasilia(instante)).toEqual({ data: "2026-12-02", hora: "23:15", minutos: 23 * 60 + 15 });
  });
  it("soma dias atravessando mês e ano", () => {
    expect(somarDias("2026-12-31", 1)).toBe("2027-01-01");
    expect(somarDias("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("dá nomes curtos de dia e mês", () => {
    expect(diaSemanaCurto("2026-12-02")).toBe("Qua");
    expect(diaSemanaCurto("2026-12-06")).toBe("Dom");
    expect(diaSemanaCurto("2026-12-05")).toBe("Sáb");
    expect(diaSemanaLongo("2026-12-02")).toBe("Quarta-feira");
    expect(mesCurto("2026-12-02")).toBe("dez");
    expect(mesCurto("2026-01-15")).toBe("jan");
  });
});

describe("idade", () => {
  it("conta anos completos", () => {
    expect(idade("1968-03-12", "2026-12-02")).toBe(58);
    expect(idade("1992-12-02", "2026-12-02")).toBe(34);
    expect(idade("1992-12-03", "2026-12-02")).toBe(33);
  });
});

describe("dinheiro e resultado", () => {
  it("formata moeda a partir de string decimal ou número", () => {
    expect(formatarMoeda("40.00")).toBe("R$ 40,00");
    expect(formatarMoeda(10)).toBe("R$ 10,00");
    expect(formatarMoeda("1234.5")).toBe("R$ 1.234,50");
  });
  it("formata resultado com as casas do exame", () => {
    expect(formatarValor("2.9", 2)).toBe("2,90");
    expect(formatarValor("2.9000", 2)).toBe("2,90");
    expect(formatarValor("95", 0)).toBe("95");
  });
});

describe("HORARIOS", () => {
  it("tem 20 horários de 08:00 a 17:30", () => {
    expect(HORARIOS).toHaveLength(20);
    expect(HORARIOS[0]).toBe("08:00");
    expect(HORARIOS[19]).toBe("17:30");
  });
});
