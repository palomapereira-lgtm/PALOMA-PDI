import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/toastContexto";
import { ApiError, api, mensagemDeErro } from "@/lib/api";
import type { FichaDoPaciente } from "../types";

/** Ficha do paciente (GET /farmacia/pacientes/:id) e a exclusão de atendimento. */
export function useFichaPaciente(pacienteId: string) {
  const { mostrar } = useToast();
  const [ficha, setFicha] = useState<FichaDoPaciente | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNaoEncontrado, setIsNaoEncontrado] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [isExcluindo, setIsExcluindo] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    setError(null);
    setIsNaoEncontrado(false);
    api
      .get<FichaDoPaciente>(`/farmacia/pacientes/${pacienteId}`, controle.signal)
      .then(setFicha)
      .catch((erro: unknown) => {
        if (controle.signal.aborted) return;
        if (erro instanceof ApiError && (erro.status === 404 || erro.status === 422)) setIsNaoEncontrado(true);
        else setError(mensagemDeErro(erro));
      })
      .finally(() => {
        if (!controle.signal.aborted) setIsLoading(false);
      });
    return () => controle.abort();
  }, [pacienteId, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  async function excluirAtendimento(atendimentoId: string) {
    setIsExcluindo(true);
    try {
      await api.delete(`/farmacia/atendimentos/${atendimentoId}`);
      mostrar("Atendimento excluído.");
      recarregar();
    } catch (erro) {
      mostrar(mensagemDeErro(erro, "Não foi possível excluir."), "erro");
    } finally {
      setIsExcluindo(false);
    }
  }

  const fichaAtual = ficha?.paciente.id === pacienteId ? ficha : null;

  return {
    ficha: fichaAtual,
    isLoading: isLoading || (!fichaAtual && !error && !isNaoEncontrado),
    error,
    isNaoEncontrado,
    recarregar,
    isExcluindo,
    excluirAtendimento,
  };
}
