import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Carregando } from "@/components/ui/Carregando";
import { TextField } from "@/components/ui/TextField";
import { useFormAtendimento, type OrigemAtendimento } from "../hooks/useFormAtendimento";
import { CampoExame } from "./CampoExame";
import { CampoObservacao } from "./CampoObservacao";
import { CampoResultado } from "./CampoResultado";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";

type FormAtendimentoProps = OrigemAtendimento & {
  onVoltar: () => void;
};

/** Formulário de registrar ou editar o resultado de um exame. */
export function FormAtendimento({ onVoltar, ...origem }: FormAtendimentoProps) {
  const form = useFormAtendimento(origem);
  const { contexto, campos, erros, exame } = form;

  if (form.erroCarga) return <ErroAoCarregar mensagem={form.erroCarga} onTentarDeNovo={form.recarregar} />;
  if (form.isLoading || !contexto) return <Carregando />;

  return (
    <Card className="p-5">
      <form onSubmit={form.handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-label text-muted-foreground">Paciente</span>
          <span className="text-body font-bold text-foreground">{contexto.pacienteNome}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoExame
            value={campos.exameId}
            opcoes={form.opcoesExame}
            isTravado={form.isExameTravado}
            error={erros.exameId}
            onChange={form.setExameId}
          />
          <TextField
            label="Data e hora"
            name="quando"
            type="datetime-local"
            max={form.agora}
            value={campos.quando}
            onChange={(evento) => form.setQuando(evento.target.value)}
            error={erros.quando}
            required
          />
        </div>
        {exame && (
          <CampoResultado exame={exame} value={campos.resultado} error={erros.resultado} onChange={form.setResultado} />
        )}
        <TextField
          label="Valor cobrado (R$)"
          name="valor"
          inputMode="decimal"
          autoComplete="off"
          value={campos.valor}
          onChange={(evento) => form.setValor(evento.target.value)}
          error={erros.valor}
          required
        />
        <CampoObservacao value={campos.observacao} onChange={form.setObservacao} />
        <AvisoDiagnostico />
        {form.erroGeral && (
          <p role="alert" className="rounded-md bg-warning px-3 py-2 text-body-sm text-warning-foreground">
            {form.erroGeral}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="sm" onClick={onVoltar}>
            Voltar
          </Button>
          <Button type="submit" size="sm" disabled={form.isSalvando}>
            {form.isEdicao ? "Salvar alterações" : "Salvar resultado"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
