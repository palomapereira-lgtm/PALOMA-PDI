import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BuscaPacientes } from "@/features/pacientes";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Pacientes() {
  useTituloPagina("Pacientes");
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">Pacientes</h1>
        <ButtonLink size="sm" to="/farmaceutico/pacientes/novo">
          <Plus className="size-4" aria-hidden />
          Novo paciente
        </ButtonLink>
      </div>
      <BuscaPacientes />
    </div>
  );
}
