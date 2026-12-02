import { FormNovoPaciente } from "@/features/pacientes";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function NovoPaciente() {
  useTituloPagina("Novo paciente");
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Novo paciente</h1>
      <FormNovoPaciente />
    </div>
  );
}
