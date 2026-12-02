import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useSessao } from "@/features/sessao";
import { api, mensagemDeErro } from "@/lib/api";
import { mascaraCelular, mascaraCpf } from "@/lib/formato";
import type { DadosConta } from "../types";
import { validarConta } from "../validarConta";

const ERRO_GENERICO = "Não foi possível criar a conta. Tente novamente.";
const VAZIO: DadosConta = { nome: "", cpf: "", nascimento: "", celular: "", senha: "", codigo: "" };

const mascaras: Partial<Record<keyof DadosConta, (valor: string) => string>> = {
  cpf: mascaraCpf,
  celular: mascaraCelular,
};

/**
 * Estado e envio de "Criar minha conta": valida na tela, POST /contas (a API já abre a sessão),
 * recarrega a sessão e vai para /inicio.
 */
export function useFormCriarConta() {
  const navigate = useNavigate();
  const { recarregar } = useSessao();
  const [dados, setDados] = useState<DadosConta>(VAZIO);
  const [erro, setErro] = useState("");
  const [isEnviando, setIsEnviando] = useState(false);

  function alterar(campo: keyof DadosConta, valor: string) {
    const mascara = mascaras[campo];
    setDados((atual) => ({ ...atual, [campo]: mascara ? mascara(valor) : valor }));
  }

  async function enviar() {
    setErro("");
    const problema = validarConta(dados);
    if (problema) {
      setErro(problema);
      return;
    }
    setIsEnviando(true);
    try {
      await api.post("/contas", dados);
      const usuario = await recarregar();
      if (usuario?.papel !== "paciente") {
        setErro("Conta criada. Entre com seu CPF e senha.");
        return;
      }
      navigate("/inicio");
    } catch (falha) {
      setErro(mensagemDeErro(falha, ERRO_GENERICO));
    } finally {
      setIsEnviando(false);
    }
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (isEnviando) return;
    void enviar();
  }

  return { dados, alterar, erro, isEnviando, handleSubmit };
}
