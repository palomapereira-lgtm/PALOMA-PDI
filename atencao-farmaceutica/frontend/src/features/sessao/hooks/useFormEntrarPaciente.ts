import { useState, type FormEvent } from "react";
import { mascaraCpf } from "@/lib/formato";

/**
 * Estado do formulário "Entrar na sua conta" (paciente).
 * O envio para POST /api/v1/auth/paciente/entrar entra na fatia de conta; por enquanto só segura o submit.
 */
export function useFormEntrarPaciente() {
  const [cpf, setCpfBruto] = useState("");
  const [senha, setSenha] = useState("");
  const [erro] = useState("");
  const [isEnviando] = useState(false);

  function setCpf(valor: string) {
    setCpfBruto(mascaraCpf(valor));
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
  }

  return { cpf, setCpf, senha, setSenha, erro, isEnviando, handleSubmit };
}
