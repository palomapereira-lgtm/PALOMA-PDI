import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { APP_TITLE } from "@/config/loja";
import { AtendimentoForm } from "@/components/farmacia/AtendimentoForm";

export const Route = createFileRoute("/farmaceutico/_area/pacientes/$id/atendimentos/$atendimentoId/editar")({
  head: () => ({ meta: [
    { title: `Editar atendimento · ${APP_TITLE}` }, { name: "description", content: "Edite um atendimento registrado." },
    { property: "og:title", content: `Editar atendimento · ${APP_TITLE}` }, { property: "og:description", content: "Edite um atendimento registrado." },
  ] }),
  component: Editar,
});

function Editar() {
  const { id, atendimentoId } = Route.useParams();
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Editar atendimento</h1>
      <AtendimentoForm pacienteId={id} atendimentoId={atendimentoId} aoTerminar={() => navigate({ to: "/farmaceutico/pacientes/$id", params: { id } })} />
    </div>
  );
}
