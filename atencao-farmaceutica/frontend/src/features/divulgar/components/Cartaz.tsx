import { LogoBandeira } from "@/components/layout/LogoBandeira";
import { Marca } from "@/components/layout/Marca";
import { Card } from "@/components/ui/Card";
import { Selo } from "@/components/ui/Selo";
import { formatarMoeda } from "@/lib/formato";
import type { ExameDoCartaz, LojaDaFarmacia } from "../types";

type CartazProps = {
  loja: LojaDaFarmacia;
  exames: ExameDoCartaz[];
  link: string;
  qrCode: string;
};

/** Cartaz A4 para imprimir: bandeira, QR Code, exames com preço, link e código de cadastro. */
export function Cartaz({ loja, exames, link, qrCode }: CartazProps) {
  return (
    <Card data-imprimir className="flex min-w-0 flex-col items-center gap-5 p-6 text-center sm:p-8">
      <LogoBandeira nome={loja.bandeira.nome} logoUrl={loja.bandeira.logoUrl} size="lg" className="h-16 text-h3" />
      <span className="text-body font-medium text-muted-foreground">{loja.nome}</span>
      <h2 className="text-h1 text-foreground">Agende seus exames pelo celular</h2>
      <p className="text-body text-muted-foreground">Aponte a câmera para o código</p>
      {qrCode ? (
        <img src={qrCode} alt="QR Code do link de agendamento" className="aspect-square w-full max-w-72" />
      ) : (
        <span aria-hidden className="aspect-square w-full max-w-72 animate-pulse rounded-lg bg-muted" />
      )}
      {exames.length > 0 && (
        <ul className="flex w-full flex-col gap-2">
          {exames.map((exame) => (
            <li
              key={exame.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-4 py-3"
            >
              <span className="text-body font-bold text-foreground">{exame.nome}</span>
              <span className="flex items-center gap-2">
                {exame.seloPreparo && <Selo>{exame.seloPreparo}</Selo>}
                <span className="text-body font-medium whitespace-nowrap text-foreground">
                  {formatarMoeda(exame.precoPadrao)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-body-sm break-all text-foreground">{link}</p>
      {loja.codigoCadastro && (
        <p className="text-body font-bold text-foreground">Código de cadastro: {loja.codigoCadastro}</p>
      )}
      <span className="flex items-center gap-1 text-label text-muted-foreground">
        por <Marca size="sm" />
      </span>
    </Card>
  );
}
