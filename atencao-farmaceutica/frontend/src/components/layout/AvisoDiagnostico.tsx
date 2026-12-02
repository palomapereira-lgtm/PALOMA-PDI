import { cn } from "@/lib/cn";

export const FRASE_DIAGNOSTICO =
  "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA.";

type AvisoDiagnosticoProps = { className?: string };

/** Aviso obrigatório da RDC junto de resultados, ficha, formulário e comprovante. */
export function AvisoDiagnostico({ className }: AvisoDiagnosticoProps) {
  return (
    <p className={cn("rounded-md bg-muted px-3 py-2 text-label font-medium text-muted-foreground", className)}>
      {FRASE_DIAGNOSTICO}
    </p>
  );
}
