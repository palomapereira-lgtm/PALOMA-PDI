import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ApiError, api, mensagemDeErro } from "@/lib/api";
import { useSessao } from "./sessaoContexto";

const ERRO_LOGIN = "E-mail ou senha inválidos";

/**
 * Estado e envio do formulário "Entrar como farmacêutico".
 * POST /auth/farmaceutico/entrar → 204; recarrega a sessão antes de abrir a Agenda.
 * Se a conta não for de farmacêutico, sai na hora e mostra o mesmo erro.
 */
export function useFormEntrarFarmaceutico() {
  const navigate = useNavigate();
  const { recarregar } = useSessao();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [isEnviando, setIsEnviando] = useState(false);

  async function entrar() {
    setErro("");
    setIsEnviando(true);
    try {
      await api.post("/auth/farmaceutico/entrar", { email: email.trim(), senha });
      const usuario = await recarregar();
      if (usuario?.papel !== "farmaceutico") {
        await api.post("/auth/sair").catch(() => undefined);
        await recarregar();
        setErro(ERRO_LOGIN);
        return;
      }
      navigate("/farmaceutico", { replace: true });
    } catch (falha) {
      const isCredencialInvalida = falha instanceof ApiError && (falha.status === 401 || falha.status === 422);
      setErro(isCredencialInvalida ? ERRO_LOGIN : mensagemDeErro(falha));
    } finally {
      setIsEnviando(false);
    }
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (isEnviando) return;
    void entrar();
  }

  return { email, setEmail, senha, setSenha, erro, isEnviando, handleSubmit };
}
