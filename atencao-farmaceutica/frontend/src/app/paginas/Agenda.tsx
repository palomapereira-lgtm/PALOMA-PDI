import { useSearchParams } from "react-router";
import { AgendaDoDia, diaDaAgenda } from "@/features/agenda";
import { useTituloPagina } from "@/hooks/useTituloPagina";
import { hojeEmBrasilia } from "@/lib/formato";

export function Agenda() {
  useTituloPagina("Agenda");
  const [parametros, setParametros] = useSearchParams();
  const hoje = hojeEmBrasilia();
  const dia = diaDaAgenda(parametros.get("data"));

  function handleMudarDia(novoDia: string) {
    setParametros(novoDia === hoje ? {} : { data: novoDia });
  }

  return (
    <div className="mx-auto w-full max-w-4xl p-4 md:p-8">
      <AgendaDoDia dia={dia} hoje={hoje} onMudarDia={handleMudarDia} />
    </div>
  );
}
