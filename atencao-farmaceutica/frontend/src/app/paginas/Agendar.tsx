import { useSearchParams } from "react-router";
import { AssistenteAgendamento } from "@/features/agendamento";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Agendar() {
  useTituloPagina("Agendar exame");
  const [parametros] = useSearchParams();
  const exame = parametros.get("exame");
  return <AssistenteAgendamento key={exame ?? ""} exameInicial={exame} />;
}
