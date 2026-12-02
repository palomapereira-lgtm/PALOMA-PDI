import { Search } from "lucide-react";
import { Carregando } from "@/components/ui/Carregando";
import { usePacientes } from "../hooks/usePacientes";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { ItemPaciente } from "./ItemPaciente";

/** Campo "Buscar por nome ou CPF" e a lista de pacientes ordenada por nome. */
export function BuscaPacientes() {
  const { busca, setBusca, pacientes, total, isLoading, error, recarregar } = usePacientes();

  function renderizarResultado() {
    if (error) return <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />;
    if (!pacientes) return <Carregando />;
    if (pacientes.length === 0) {
      return <p className="text-body-sm text-muted-foreground">Nenhum paciente encontrado.</p>;
    }
    return (
      <>
        <ul className="flex flex-col gap-2" aria-busy={isLoading}>
          {pacientes.map((paciente) => (
            <ItemPaciente key={paciente.id} paciente={paciente} />
          ))}
        </ul>
        {total > pacientes.length && (
          <p className="text-body-sm text-muted-foreground">
            Mostrando {pacientes.length} de {total}. Busque pelo nome ou CPF para achar os demais.
          </p>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          aria-label="Buscar paciente"
          placeholder="Buscar por nome ou CPF"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          className="min-h-11 w-full min-w-0 rounded-md border border-input bg-card pr-3 pl-9 text-body text-foreground outline-none placeholder:text-subtle-foreground focus:border-primary focus:ring-2 focus:ring-highlight"
        />
      </div>
      {renderizarResultado()}
    </div>
  );
}
