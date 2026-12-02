import { describe, expect, it } from "vitest";
import { validarNovoPaciente } from "./validarNovoPaciente";

const valido = { nome: "Ana Souza", cpf: "123.456.789-09", nascimento: "1990-01-01", celular: "", cronico: false };

describe("validarNovoPaciente", () => {
  it("aceita um cadastro completo, com celular vazio", () => {
    expect(validarNovoPaciente(valido, "2026-12-02")).toEqual({});
  });

  it("aponta cada campo com a mensagem do Lovable", () => {
    const erros = validarNovoPaciente(
      { nome: "Al", cpf: "111.111.111-11", nascimento: "2026-12-03", celular: "(11) 9876", cronico: true },
      "2026-12-02",
    );
    expect(erros).toEqual({
      nome: "Informe o nome completo.",
      cpf: "CPF inválido.",
      nascimento: "Informe a data de nascimento.",
      celular: "Celular incompleto.",
    });
  });

  it("aceita celular com 10 dígitos no balcão", () => {
    expect(validarNovoPaciente({ ...valido, celular: "(11) 3456-7890" }, "2026-12-02")).toEqual({});
  });
});
