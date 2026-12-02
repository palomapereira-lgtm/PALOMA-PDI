import { classesCampo } from "./estiloCampo";

type CampoObservacaoProps = {
  value: string;
  onChange: (valor: string) => void;
};

const LIMITE = 500;

/** "Observação (opcional)" com contador "N/500". */
export function CampoObservacao({ value, onChange }: CampoObservacaoProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="campo-observacao" className="text-body-sm font-medium text-foreground">
        Observação (opcional)
      </label>
      <textarea
        id="campo-observacao"
        name="observacao"
        maxLength={LIMITE}
        value={value}
        aria-describedby="campo-observacao-contador"
        onChange={(evento) => onChange(evento.target.value)}
        className={classesCampo("min-h-20 py-2")}
      />
      <p id="campo-observacao-contador" className="text-label text-subtle-foreground">
        {value.length}/{LIMITE}
      </p>
    </div>
  );
}
