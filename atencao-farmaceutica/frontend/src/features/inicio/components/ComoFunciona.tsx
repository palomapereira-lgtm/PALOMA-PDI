import { Selo } from "@/components/ui/Selo";
import { PASSOS } from "../passos";

/** "Como funciona:" em etiquetas pequenas com ícone — apoio discreto, depois da ação principal. */
export function ComoFunciona() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span id="inicio-como-funciona" className="text-body-sm text-muted-foreground">
        Como funciona:
      </span>
      <ol aria-labelledby="inicio-como-funciona" className="contents">
        {PASSOS.map(({ texto, Icone }) => (
          <li key={texto} className="flex">
            <Selo variant="contorno" className="gap-1.5 px-2.5 text-body-sm font-normal">
              <Icone className="size-4 shrink-0 text-brand" aria-hidden />
              {texto}
            </Selo>
          </li>
        ))}
      </ol>
    </div>
  );
}
