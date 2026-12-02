import { useState, type FormEvent } from "react";

/**
 * Estado do formulário "Entrar como farmacêutico".
 * O envio para POST /api/v1/auth/farmaceutico/entrar entra na fatia de login; por enquanto só segura o submit.
 */
export function useFormEntrarFarmaceutico() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro] = useState("");
  const [isEnviando] = useState(false);

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
  }

  return { email, setEmail, senha, setSenha, erro, isEnviando, handleSubmit };
}
