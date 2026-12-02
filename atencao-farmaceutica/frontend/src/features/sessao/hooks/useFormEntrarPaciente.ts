import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { api, mensagemDeErro } from "@/lib/api";
import { mascaraCpf } from "@/lib/formato";
import { useSessao } from "./sessaoContexto";

const ERRO_LOGIN = "CPF ou senha inválidos";

/**
 * Estado e envio do formulário "Entrar na sua conta" (paciente).
 * POST /auth/paciente/entrar → recarrega a sessão → /inicio.
 */
export function useFormEntrarPaciente() {
  const navigate = useNavigate();
  const { recarregar } = useSessao();
  const [cpf, setCpfBruto] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [isEnviando, setIsEnviando] = useState(false);

  function setCpf(valor: string) {
    setCpfBruto(mascaraCpf(valor));
  }

  async function enviar() {
    setErro("");
    setIsEnviando(true);
    try {
      await api.post("/auth/paciente/entrar", { cpf, senha });
      const usuario = await recarregar();
      if (usuario?.papel !== "paciente") {
        setErro(ERRO_LOGIN);
        return;
      }
      navigate("/inicio");
    } catch (falha) {
      setErro(mensagemDeErro(falha, ERRO_LOGIN));
    } finally {
      setIsEnviando(false);
    }
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (isEnviando) return;
    void enviar();
  }

  return { cpf, setCpf, senha, setSenha, erro, isEnviando, handleSubmit };
}
