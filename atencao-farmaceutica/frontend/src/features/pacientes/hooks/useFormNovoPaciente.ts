import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useToast } from "@/components/ui/toastContexto";
import { ApiError, api } from "@/lib/api";
import { hojeEmBrasilia, mascaraCelular, mascaraCpf, somenteDigitos } from "@/lib/formato";
import type { CamposNovoPaciente, ErrosNovoPaciente } from "../types";
import { validarNovoPaciente } from "../validarNovoPaciente";

const CAMPOS_VAZIOS: CamposNovoPaciente = { nome: "", cpf: "", nascimento: "", celular: "", cronico: false };

/** Estado, validação e envio do cadastro de paciente no balcão (POST /farmacia/pacientes). */
export function useFormNovoPaciente() {
  const navigate = useNavigate();
  const { mostrar } = useToast();
  const [campos, setCampos] = useState<CamposNovoPaciente>(CAMPOS_VAZIOS);
  const [erros, setErros] = useState<ErrosNovoPaciente>({});
  const [erroGeral, setErroGeral] = useState("");
  const [isEnviando, setIsEnviando] = useState(false);
  const hoje = hojeEmBrasilia();

  function alterar<K extends keyof CamposNovoPaciente>(campo: K, valor: CamposNovoPaciente[K]) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }));
    setErros((atuais) => ({ ...atuais, [campo]: undefined }));
  }

  const setNome = (valor: string) => alterar("nome", valor);
  const setCpf = (valor: string) => alterar("cpf", mascaraCpf(valor));
  const setNascimento = (valor: string) => alterar("nascimento", valor);
  const setCelular = (valor: string) => alterar("celular", mascaraCelular(valor));
  const setCronico = (valor: boolean) => alterar("cronico", valor);

  async function cadastrar() {
    setIsEnviando(true);
    try {
      const criado = await api.post<{ id: string }>("/farmacia/pacientes", {
        nome: campos.nome.trim(),
        cpf: somenteDigitos(campos.cpf),
        nascimento: campos.nascimento,
        celular: campos.celular ? somenteDigitos(campos.celular) : null,
        cronico: campos.cronico,
      });
      mostrar("Paciente cadastrado.");
      navigate(`/farmaceutico/pacientes/${criado.id}`);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 409) setErros({ cpf: erro.message });
      else if (erro instanceof ApiError && erro.status === 422) setErroGeral(erro.message);
      else setErroGeral("Não foi possível salvar.");
    } finally {
      setIsEnviando(false);
    }
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (isEnviando) return;
    setErroGeral("");
    const encontrados = validarNovoPaciente(campos, hoje);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      const primeiro = Object.keys(encontrados)[0];
      evento.currentTarget.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    void cadastrar();
  }

  return {
    campos,
    erros,
    erroGeral,
    isEnviando,
    hoje,
    setNome,
    setCpf,
    setNascimento,
    setCelular,
    setCronico,
    handleSubmit,
  };
}
