/** Estado "carregando" do Início: blocos cinza no formato da tela, para o layout não pular. */
export function EsqueletoInicio() {
  const bloco = "rounded-2xl bg-muted motion-safe:animate-pulse";
  return (
    <div role="status" aria-label="Carregando…" className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col gap-2">
        <span className={`h-8 w-40 ${bloco}`} />
        <span className={`h-5 w-56 ${bloco}`} />
      </div>
      <span className={`h-64 md:h-48 ${bloco}`} />
      <span className={`h-8 w-full max-w-xl ${bloco}`} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <span className={`h-36 ${bloco}`} />
        <span className={`hidden h-36 md:block ${bloco}`} />
        <span className={`hidden h-36 md:block ${bloco}`} />
      </div>
    </div>
  );
}
