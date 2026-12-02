import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useToast } from "@/components/ui/toastContexto";
import { ApiError, api, mensagemDeErro } from "@/lib/api";
import {
  camposIniciaisNovo,
  corpoDoAtendimento,
  paraCampoDataHora,
  resultadoParaCampo,
  somenteNumeroComVirgula,
  validarAtendimento,
  valorParaCampo,
} from "../regrasAtendimento";
import type {
  AgendamentoDeOrigem,
  AtendimentoSalvo,
  CamposAtendimento,
  ContextoAtendimento,
  ErrosAtendimento,
  Exame,
} from "../types";

export type OrigemAtendimento = {
  pacienteId: string;
  /** Registro vindo da Agenda (`?agendamento=`). */
  agendamentoId?: string;
  /** Dia do agendamento (`?data=`), para achá-lo na agenda daquele dia. */
  dataAgendamento?: string;
  /** Edição de um atendimento já salvo. */
  atendimentoId?: string;
  onConcluir: () => void;
};

type RespostaFicha = { paciente: { nome: string }; proximosAgendamentos: AgendamentoDeOrigem[] };
type RespostaAgenda = { agendamentos: (AgendamentoDeOrigem & { paciente: { id: string } })[] };

const CAMPOS_VAZIOS: CamposAtendimento = { exameId: "", quando: "", resultado: "", valor: "", observacao: "" };
const ERRO_SALVAR = "Não foi possível salvar. Tente novamente.";

async function buscarAgendamento(
  id: string,
  ficha: RespostaFicha,
  data: string | undefined,
  signal: AbortSignal,
): Promise<AgendamentoDeOrigem | null> {
  const daFicha = ficha.proximosAgendamentos.find((agendamento) => agendamento.id === id);
  if (daFicha) return daFicha;
  if (!data) return null;
  const agenda = await api.get<RespostaAgenda>(`/farmacia/agenda?data=${data}`, signal);
  return agenda.agendamentos.find((agendamento) => agendamento.id === id) ?? null;
}

/** Carrega paciente, exames, agendamento ou atendimento; valida e salva o resultado. */
export function useFormAtendimento({ pacienteId, agendamentoId, dataAgendamento, atendimentoId, onConcluir }: OrigemAtendimento) {
  const { mostrar } = useToast();
  const [contexto, setContexto] = useState<ContextoAtendimento | null>(null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [campos, setCampos] = useState<CamposAtendimento>(CAMPOS_VAZIOS);
  const [erros, setErros] = useState<ErrosAtendimento>({});
  const [erroGeral, setErroGeral] = useState("");
  const [isSalvando, setIsSalvando] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    const { signal } = controle;
    setContexto(null);
    setErroCarga(null);

    async function carregar() {
      const [ficha, exames, atendimento] = await Promise.all([
        api.get<RespostaFicha>(`/farmacia/pacientes/${pacienteId}`, signal),
        api.get<{ data: Exame[] }>("/farmacia/exames?incluirInativos=true", signal),
        atendimentoId ? api.get<AtendimentoSalvo>(`/farmacia/atendimentos/${atendimentoId}`, signal) : null,
      ]);
      const agendamento =
        !atendimento && agendamentoId ? await buscarAgendamento(agendamentoId, ficha, dataAgendamento, signal) : null;
      if (!atendimento && agendamentoId && !agendamento) throw new ApiError(404, "NAO_ENCONTRADO", "Agendamento não encontrado.");

      const listaExames = [...exames.data].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
      const agora = paraCampoDataHora(new Date());
      setCampos(
        atendimento
          ? {
              exameId: atendimento.exame.id,
              quando: paraCampoDataHora(atendimento.realizadoEm),
              resultado: resultadoParaCampo(atendimento.valorResultado, atendimento.exame.casasDecimais),
              valor: valorParaCampo(atendimento.valorCobrado),
              observacao: atendimento.observacao ?? "",
            }
          : camposIniciaisNovo(listaExames, agendamento, agora),
      );
      setErros({});
      setErroGeral("");
      setContexto({ pacienteNome: ficha.paciente.nome, exames: listaExames, agendamento, atendimento });
    }

    carregar().catch((erro: unknown) => {
      if (signal.aborted) return;
      const naoEncontrado = erro instanceof ApiError && (erro.status === 404 || erro.status === 422);
      setErroCarga(naoEncontrado ? erro.message : mensagemDeErro(erro));
    });
    return () => controle.abort();
  }, [pacienteId, agendamentoId, dataAgendamento, atendimentoId, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  function alterar(campo: keyof CamposAtendimento, valor: string) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }));
    setErros((atuais) => ({ ...atuais, [campo]: undefined }));
  }

  const exames = contexto?.exames ?? [];
  const exame = exames.find((item) => item.id === campos.exameId);
  const opcoesExame = exames.filter((item) => item.ativo || item.id === campos.exameId);
  const isEdicao = Boolean(contexto?.atendimento);
  const isExameTravado = Boolean(contexto?.agendamento) && !isEdicao;
  const agora = paraCampoDataHora(new Date());

  async function salvar(exameEscolhido: Exame) {
    setIsSalvando(true);
    try {
      const corpo = corpoDoAtendimento(campos, exameEscolhido);
      if (contexto?.atendimento) {
        await api.patch(`/farmacia/atendimentos/${contexto.atendimento.id}`, corpo);
        mostrar("Atendimento atualizado.");
      } else {
        await api.post("/farmacia/atendimentos", {
          pacienteId,
          ...(contexto?.agendamento ? { agendamentoId: contexto.agendamento.id } : {}),
          ...corpo,
        });
        mostrar("Resultado registrado.");
      }
      onConcluir();
    } catch (erro) {
      const temMensagem = erro instanceof ApiError && (erro.status === 409 || erro.status === 422);
      setErroGeral(temMensagem ? erro.message : ERRO_SALVAR);
    } finally {
      setIsSalvando(false);
    }
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (isSalvando) return;
    setErroGeral("");
    const encontrados = validarAtendimento(campos, exame, paraCampoDataHora(new Date()));
    setErros(encontrados);
    const primeiro = Object.keys(encontrados)[0];
    if (primeiro || !exame) {
      evento.currentTarget.querySelector<HTMLElement>(`[name="${primeiro ?? "exameId"}"]`)?.focus();
      return;
    }
    void salvar(exame);
  }

  return {
    contexto,
    isLoading: !contexto && !erroCarga,
    erroCarga,
    recarregar,
    campos,
    erros,
    erroGeral,
    isSalvando,
    isEdicao,
    isExameTravado,
    exame,
    opcoesExame,
    agora,
    setExameId: (valor: string) => alterar("exameId", valor),
    setQuando: (valor: string) => alterar("quando", valor),
    setResultado: (valor: string) => alterar("resultado", somenteNumeroComVirgula(valor)),
    setValor: (valor: string) => alterar("valor", somenteNumeroComVirgula(valor)),
    setObservacao: (valor: string) => alterar("observacao", valor.slice(0, 500)),
    handleSubmit,
  };
}
