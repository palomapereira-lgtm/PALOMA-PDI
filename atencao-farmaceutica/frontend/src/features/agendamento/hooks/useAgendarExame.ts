import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import type { AgendamentoCriado, DiaDisponivel, Etapa, ExameAgendavel } from "../types";
import { useConsultaApi } from "@/hooks/useConsultaApi";

type Lista<T> = { data: T[] };

export const ERRO_HORARIO_OCUPADO = "Este horário acabou de ser reservado. Escolha outro.";
export const ERRO_AGENDAR = "Não foi possível agendar. Tente novamente.";

/** Primeiro dia com horário livre; se nenhum tiver, o primeiro da lista. */
export function diaInicial(dias: DiaDisponivel[]): string | null {
  return (dias.find((dia) => dia.temHorarioLivre) ?? dias[0])?.data ?? null;
}

/**
 * Estado do assistente "Agendar exame" (3 etapas + tela de sucesso).
 * `exameInicial` vem de `?exame=<id>` e faz o assistente começar na etapa 2.
 */
export function useAgendarExame(exameInicial: string | null) {
  const [etapa, setEtapa] = useState<Etapa>(exameInicial ? 2 : 1);
  const [exameId, setExameId] = useState<string | null>(exameInicial);
  const [diaEscolhido, setDiaEscolhido] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [isSalvando, setIsSalvando] = useState(false);
  const [criado, setCriado] = useState<AgendamentoCriado | null>(null);

  const exames = useConsultaApi("exames", (signal) =>
    api.get<Lista<ExameAgendavel>>("/me/exames", signal).then((r) => r.data),
  );
  const dias = useConsultaApi("dias", (signal) =>
    api.get<Lista<DiaDisponivel>>("/me/dias-disponiveis", signal).then((r) => r.data),
  );

  const dia = diaEscolhido ?? (dias.data ? diaInicial(dias.data) : null);
  const horarios = useConsultaApi(dia, (signal) =>
    api.get<Lista<string>>(`/me/horarios-livres?data=${encodeURIComponent(dia ?? "")}`, signal).then((r) => r.data),
  );

  const exame = exames.data?.find((item) => item.id === exameId) ?? null;

  function escolherExame(id: string) {
    setExameId(id);
    setHora(null);
    setErro("");
    setEtapa(2);
  }

  function escolherDia(data: string) {
    setDiaEscolhido(data);
    setHora(null);
  }

  function voltar() {
    setErro("");
    setEtapa((atual) => (atual === 3 ? 2 : 1));
  }

  function continuar() {
    if (!exame || !hora) return;
    setErro("");
    setEtapa(3);
  }

  async function confirmar() {
    if (!exame || !dia || !hora || isSalvando) return;
    setErro("");
    setIsSalvando(true);
    try {
      const resposta = await api.post<AgendamentoCriado>("/me/agendamentos", { exameId: exame.id, data: dia, hora });
      setCriado(resposta);
    } catch (falha) {
      const ocupado = falha instanceof ApiError && falha.code === "HORARIO_OCUPADO";
      setErro(ocupado ? ERRO_HORARIO_OCUPADO : ERRO_AGENDAR);
      if (ocupado) {
        setHora(null);
        setEtapa(2);
        horarios.recarregar();
        dias.recarregar();
      }
    } finally {
      setIsSalvando(false);
    }
  }

  return {
    etapa,
    erro,
    criado,
    exames,
    exame,
    exameId,
    dias,
    dia,
    horarios,
    hora,
    isSalvando,
    escolherExame,
    escolherDia,
    escolherHora: setHora,
    voltar,
    continuar,
    confirmar,
  };
}
