import type { Exame } from "../types";
import { classesCampo } from "./estiloCampo";

type CampoExameProps = {
  value: string;
  opcoes: Exame[];
  isTravado: boolean;
  error?: string;
  onChange: (exameId: string) => void;
};

/** Lista "Exame". Travada quando o registro vem de um agendamento. */
export function CampoExame({ value, opcoes, isTravado, error, onChange }: CampoExameProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor="campo-exame" className="text-body-sm font-medium text-foreground">
        Exame
      </label>
      <select
        id="campo-exame"
        name="exameId"
        value={value}
        disabled={isTravado}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "campo-exame-erro" : undefined}
        onChange={(evento) => onChange(evento.target.value)}
        className={classesCampo()}
      >
        {!value && <option value="">Escolha o exame</option>}
        {opcoes.map((exame) => (
          <option key={exame.id} value={exame.id}>
            {exame.nome}
          </option>
        ))}
      </select>
      {error && (
        <p id="campo-exame-erro" className="text-body-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
