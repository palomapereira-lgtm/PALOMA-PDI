import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { useFormNovoPaciente } from "../hooks/useFormNovoPaciente";

/** Cadastro de paciente no balcão: nome, CPF, nascimento, celular e "Paciente crônico". */
export function FormNovoPaciente() {
  const navigate = useNavigate();
  const { campos, erros, erroGeral, isEnviando, hoje, setNome, setCpf, setNascimento, setCelular, setCronico, handleSubmit } =
    useFormNovoPaciente();

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Nome completo"
          name="nome"
          autoComplete="off"
          value={campos.nome}
          onChange={(evento) => setNome(evento.target.value)}
          error={erros.nome}
          required
        />
        <TextField
          label="CPF"
          name="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={campos.cpf}
          onChange={(evento) => setCpf(evento.target.value)}
          error={erros.cpf}
          required
        />
        <TextField
          label="Data de nascimento"
          name="nascimento"
          type="date"
          max={hoje}
          value={campos.nascimento}
          onChange={(evento) => setNascimento(evento.target.value)}
          error={erros.nascimento}
          required
        />
        <TextField
          label="Celular (opcional)"
          name="celular"
          inputMode="tel"
          placeholder="(00) 00000-0000"
          value={campos.celular}
          onChange={(evento) => setCelular(evento.target.value)}
          error={erros.celular}
        />
        <label className="flex min-h-11 items-center gap-3 text-body text-foreground">
          <input
            type="checkbox"
            name="cronico"
            className="size-5 accent-primary"
            checked={campos.cronico}
            onChange={(evento) => setCronico(evento.target.checked)}
          />
          Paciente crônico
        </label>
        {erroGeral && (
          <p role="alert" className="rounded-md bg-warning px-3 py-2 text-body-sm text-warning-foreground">
            {erroGeral}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="sm" onClick={() => navigate("/farmaceutico/pacientes")}>
            Voltar
          </Button>
          <Button type="submit" size="sm" disabled={isEnviando}>
            Cadastrar paciente
          </Button>
        </div>
      </form>
    </Card>
  );
}
