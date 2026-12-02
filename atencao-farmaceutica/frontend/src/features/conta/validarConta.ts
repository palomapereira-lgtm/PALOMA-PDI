import { cpfValido, somenteDigitos } from "@/lib/formato";
import type { DadosConta } from "./types";

/**
 * Validações da tela "Criar minha conta", na ordem do Lovable (§2.3).
 * Devolve a primeira mensagem de erro, ou `null` quando está tudo certo.
 */
export function validarConta(dados: DadosConta): string | null {
  if (dados.nome.trim().length < 3) return "Informe seu nome completo.";
  if (!cpfValido(dados.cpf)) return "CPF inválido.";
  if (somenteDigitos(dados.celular).length !== 11) return "Celular inválido.";
  if (dados.senha.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
  if (!dados.codigo.trim()) return "Informe o código de cadastro da farmácia.";
  return null;
}
