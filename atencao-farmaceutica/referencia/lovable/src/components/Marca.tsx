import icone from "@/assets/marca/radar-saude-icone.svg";

export function MarcaRadar({ tamanho = 24, texto = "text-body" }: { tamanho?: number; texto?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src={icone} alt="" width={tamanho} height={tamanho} />
      <span className={`${texto} font-bold text-foreground`}>Radar <span className="text-brand">Saúde</span></span>
    </span>
  );
}
export { icone as iconeRadar };
