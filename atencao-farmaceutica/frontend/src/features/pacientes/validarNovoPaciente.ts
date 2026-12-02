import { cpfValido, somenteDigitos } from "@/lib/formato";
import type { CamposNovoPaciente, ErrosNovoPaciente } from "./types";

/** Regras do cadastro no balcão (LOVABLE.md §3.5). `hoje` = "AAAA-MM-DD" em Brasília. */
export function validarNovoPaciente(campos: CamposNovoPaciente, hoje: string): ErrosNovoPaciente {
  const erros: ErrosNovoPaciente = {};
  if (campos.nome.trim().length < 3) erros.nome = "Informe o nome completo.";
  if (!cpfValido(campos.cpf)) erros.cpf = "CPF inválido.";
  if (!campos.nascimento || campos.nascimento > hoje) erros.nascimento = "Informe a data de nascimento.";
  if (campos.celular && somenteDigitos(campos.celular).length < 10) erros.celular = "Celular incompleto.";
  return erros;
}
