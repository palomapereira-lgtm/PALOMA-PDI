import { describe, expect, it } from "vitest";
import { validarConta } from "./validarConta";
import type { DadosConta } from "./types";

const valido: DadosConta = {
  nome: "Ana Teste",
  cpf: "529.982.247-25",
  nascimento: "1990-01-01",
  celular: "(11) 98888-7777",
  senha: "segredo1",
  codigo: "ABC",
};

describe("validarConta", () => {
  it("aceita dados completos", () => {
    expect(validarConta(valido)).toBeNull();
  });

  it("para no primeiro erro, na ordem nome → CPF → celular → senha → código", () => {
    const tudoErrado: DadosConta = { nome: " a ", cpf: "111", nascimento: "", celular: "11", senha: "1", codigo: " " };
    expect(validarConta(tudoErrado)).toBe("Informe seu nome completo.");
    expect(validarConta({ ...tudoErrado, nome: "Ana" })).toBe("CPF inválido.");
    expect(validarConta({ ...valido, celular: "(11) 9888-7777" })).toBe("Celular inválido.");
    expect(validarConta({ ...valido, senha: "12345" })).toBe("A senha precisa ter pelo menos 6 caracteres.");
    expect(validarConta({ ...valido, codigo: "  " })).toBe("Informe o código de cadastro da farmácia.");
  });

  it("recusa CPF com dígito verificador errado", () => {
    expect(validarConta({ ...valido, cpf: "529.982.247-24" })).toBe("CPF inválido.");
  });
});
