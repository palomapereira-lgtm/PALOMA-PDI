import { formatarValor } from "@/lib/formato";
import { dicaDoResultado } from "../regrasAtendimento";
import type { Exame } from "../types";
import { classesCampo } from "./estiloCampo";

type CampoResultadoProps = {
  exame: Exame;
  value: string;
  error?: string;
  onChange: (valor: string) => void;
};

/** Bloco em destaque "Resultado (<unidade>)", com foco automático e a faixa aceita. */
export function CampoResultado({ exame, value, error, onChange }: CampoResultadoProps) {
  const descritoPor = ["campo-resultado-dica", error ? "campo-resultado-erro" : ""].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-2 rounded-lg border-2 border-primary bg-secondary p-4">
      <label htmlFor="campo-resultado" className="text-h3 text-foreground">
        Resultado ({exame.unidade})
      </label>
      <span className="flex items-center gap-2">
        <input
          id="campo-resultado"
          name="resultado"
          inputMode="decimal"
          autoComplete="off"
          // Foco no campo principal: o farmacêutico chega aqui para digitar o resultado.
          autoFocus
          value={value}
          placeholder={formatarValor(0, exame.casasDecimais)}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor}
          onChange={(evento) => onChange(evento.target.value)}
          className={classesCampo("min-h-14 text-h2")}
        />
        <span className="shrink-0 text-body font-medium text-foreground">{exame.unidade}</span>
      </span>
      <p id="campo-resultado-dica" className="text-label text-muted-foreground">
        {dicaDoResultado(exame)}
      </p>
      {error && (
        <p id="campo-resultado-erro" className="text-body-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
