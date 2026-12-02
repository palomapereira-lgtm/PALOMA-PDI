type LinhaDeclaracaoProps = {
  rotulo: string;
  valor: string;
};

/** Par rótulo/valor da Declaração (empilha no celular, lado a lado no computador e no papel). */
export function LinhaDeclaracao({ rotulo, valor }: LinhaDeclaracaoProps) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2 print:flex-row print:gap-2">
      <dt className="text-body-sm text-muted-foreground sm:w-48 sm:shrink-0 print:w-48 print:shrink-0">{rotulo}</dt>
      <dd className="min-w-0 text-body break-words text-foreground">{valor}</dd>
    </div>
  );
}
