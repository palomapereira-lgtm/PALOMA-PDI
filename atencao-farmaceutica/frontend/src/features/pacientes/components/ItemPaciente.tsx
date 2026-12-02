import { Link } from "react-router";
import { idade, mascaraCpf } from "@/lib/formato";
import type { Paciente } from "../types";
import { SelosPaciente } from "./SelosPaciente";

type ItemPacienteProps = {
  paciente: Paciente;
};

/** Linha da lista: nome, "CPF … · NN anos" e selos; leva para a ficha. */
export function ItemPaciente({ paciente }: ItemPacienteProps) {
  return (
    <li>
      <Link
        to={`/farmaceutico/pacientes/${paciente.id}`}
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-4 shadow-card transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-body font-medium text-foreground">{paciente.nome}</span>
          <span className="text-body-sm text-muted-foreground">
            CPF {mascaraCpf(paciente.cpf)} · {idade(paciente.nascimento)} anos
          </span>
        </span>
        <SelosPaciente isCronico={paciente.cronico} temConta={paciente.temConta} />
      </Link>
    </li>
  );
}
