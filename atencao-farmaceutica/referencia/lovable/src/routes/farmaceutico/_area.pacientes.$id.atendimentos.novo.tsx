import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { APP_TITLE } from "@/config/loja";
import { AtendimentoForm } from "@/components/farmacia/AtendimentoForm";

export const Route = createFileRoute("/farmaceutico/_area/pacientes/$id/atendimentos/novo")({
  validateSearch: (s: Record<string, unknown>): { agendamento?: string } => (typeof s["agendamento"] === "string" ? { agendamento: s["agendamento"] } : {}),
  head: () => ({ meta: [
    { title: `Registrar resultado · ${APP_TITLE}` }, { name: "description", content: "Registre o resultado do exame." },
    { property: "og:title", content: `Registrar resultado · ${APP_TITLE}` }, { property: "og:description", content: "Registre o resultado do exame." },
  ] }),
  component: Novo,
});

function Novo() {
  const { id } = Route.useParams();
  const { agendamento } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Registrar resultado</h1>
      <AtendimentoForm pacienteId={id} agendamentoId={agendamento}
        aoTerminar={() => agendamento ? navigate({ to: "/farmaceutico" }) : navigate({ to: "/farmaceutico/pacientes/$id", params: { id } })} />
    </div>
  );
}
