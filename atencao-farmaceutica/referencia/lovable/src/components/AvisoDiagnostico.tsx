export const FRASE_DIAGNOSTICO = "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA.";

export function AvisoDiagnostico({ className = "" }: { className?: string }) {
  return <p className={`rounded bg-muted px-3 py-2 text-label font-medium text-muted-foreground ${className}`}>{FRASE_DIAGNOSTICO}</p>;
}
