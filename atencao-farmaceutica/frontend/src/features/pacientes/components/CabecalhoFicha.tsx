import { Plus } from "lucide-react";
import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { idade, mascaraCelular } from "@/lib/formato";
import type { Paciente } from "../types";
import { SelosPaciente } from "./SelosPaciente";

type CabecalhoFichaProps = {
  paciente: Paciente;
};

/** Nome, idade, telefone, "Registrar exame", selos e o aviso RDC. */
export function CabecalhoFicha({ paciente }: CabecalhoFichaProps) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-h2 break-words text-foreground">{paciente.nome}</h1>
          <span className="text-body-sm text-muted-foreground">
            {idade(paciente.nascimento)} anos · {paciente.celular ? mascaraCelular(paciente.celular) : "Sem telefone"}
          </span>
        </div>
        <ButtonLink size="sm" to={`/farmaceutico/pacientes/${paciente.id}/atendimentos/novo`}>
          <Plus className="size-4" aria-hidden />
          Registrar exame
        </ButtonLink>
      </div>
      <SelosPaciente isCronico={paciente.cronico} temConta={paciente.temConta} />
      <AvisoDiagnostico />
    </Card>
  );
}
