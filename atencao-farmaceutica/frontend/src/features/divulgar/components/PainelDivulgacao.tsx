import { Copy, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Carregando } from "@/components/ui/Carregando";
import { useDivulgar } from "../hooks/useDivulgar";
import { Cartaz } from "./Cartaz";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";

/** Tela Divulgar: link, texto pronto, imprimir cartaz, baixar QR Code e a prévia do cartaz. */
export function PainelDivulgacao() {
  const divulgar = useDivulgar();
  const { loja } = divulgar;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h2 text-foreground" data-nao-imprimir>
        Divulgar
      </h1>
      {divulgar.error && <ErroAoCarregar mensagem={divulgar.error} onTentarDeNovo={divulgar.recarregar} />}
      {divulgar.isLoading && <Carregando />}
      {loja && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5" data-nao-imprimir>
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-h3 text-foreground">Link do app</h2>
              <p className="rounded-md bg-muted px-3 py-2 text-body-sm break-all text-foreground">{divulgar.link}</p>
              <Button size="sm" onClick={divulgar.copiarLink}>
                <Copy className="size-4" aria-hidden />
                Copiar link
              </Button>
            </Card>
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-h3 text-foreground">Texto para WhatsApp e Instagram</h2>
              <p className="rounded-md bg-muted px-3 py-2 text-body-sm break-words text-foreground">{divulgar.texto}</p>
              <Button size="sm" variant="secondary" onClick={divulgar.copiarTexto}>
                <Copy className="size-4" aria-hidden />
                Copiar texto
              </Button>
            </Card>
            <Card className="flex flex-col gap-2 p-5 sm:flex-row">
              <Button size="sm" className="flex-1" onClick={divulgar.imprimirCartaz}>
                <Printer className="size-4" aria-hidden />
                Imprimir cartaz
              </Button>
              <Button size="sm" variant="secondary" className="flex-1" disabled={!divulgar.qrCode} onClick={divulgar.baixarQrCode}>
                <Download className="size-4" aria-hidden />
                Baixar QR Code
              </Button>
            </Card>
          </div>
          <Cartaz loja={loja} exames={divulgar.exames} link={divulgar.link} qrCode={divulgar.qrCode} />
        </div>
      )}
    </div>
  );
}
