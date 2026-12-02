import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { APP_TITLE, loja } from "@/config/loja";
import { MarcaRadar } from "@/components/Marca";
import { examesAtivos } from "@/lib/paciente-dados";
import { formatarReais } from "@/lib/formato";
import { supabase } from "@/integrations/supabase/client";
import { botaoPri, botaoSec } from "@/lib/farmacia-dados";

export const Route = createFileRoute("/farmaceutico/_area/divulgar")({
  head: () => ({ meta: [
    { title: `Divulgar · ${APP_TITLE}` }, { name: "description", content: "Link, QR Code e cartaz para divulgar o agendamento." },
    { property: "og:title", content: `Divulgar · ${APP_TITLE}` }, { property: "og:description", content: "Link, QR Code e cartaz para divulgar o agendamento." },
  ] }),
  component: Divulgar,
});

function Divulgar() {
  const [link, setLink] = useState("");
  const [qr, setQr] = useState("");
  const exames = useQuery({ queryKey: ["exames-ativos"], queryFn: examesAtivos });
  const codigo = useQuery({ queryKey: ["loja-codigo"], queryFn: async () => {
    const { data } = await supabase.from("loja").select("codigo_convite").limit(1).single();
    return data?.codigo_convite ?? "";
  } });
  const cod = codigo.data ? ` Código de cadastro: ${codigo.data}` : "";
  useEffect(() => {
    const l = `${window.location.origin}/`;
    setLink(l);
    QRCode.toDataURL(l, { width: 1024, margin: 2, color: { dark: "#061938", light: "#FFFFFF" } }).then(setQr);
  }, []);
  const texto = `Agora você pode agendar seus exames aqui na ${loja.bandeira.nome} pelo celular: ${link}${cod}`;
  const copiar = async (t: string, msg: string) => { await navigator.clipboard.writeText(t); toast.success(msg); };
  function baixar() {
    const a = document.createElement("a");
    a.href = qr; a.download = "qrcode-radar-saude.png"; a.click();
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 md:p-8">
      <h1 className="text-h2 text-foreground print:hidden">Divulgar</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5 print:hidden">
          <section className="card-surface flex flex-col gap-3 p-5">
            <h2 className="text-h3 text-foreground">Link do app</h2>
            <p className="break-all rounded bg-muted px-3 py-2 text-body-sm text-foreground">{link}</p>
            <button onClick={() => copiar(link, "Link copiado.")} className={botaoPri}><Copy className="size-4" />Copiar link</button>
          </section>
          <section className="card-surface flex flex-col gap-3 p-5">
            <h2 className="text-h3 text-foreground">Texto para WhatsApp e Instagram</h2>
            <p className="rounded bg-muted px-3 py-2 text-body-sm text-foreground">{texto}</p>
            <button onClick={() => copiar(texto, "Texto copiado.")} className={botaoSec}><Copy className="size-4" />Copiar texto</button>
          </section>
          <section className="card-surface flex flex-col gap-2 p-5 sm:flex-row">
            <button onClick={() => window.print()} className={`${botaoPri} flex-1`}><Printer className="size-4" />Imprimir cartaz</button>
            <button onClick={baixar} disabled={!qr} className={`${botaoSec} flex-1`}><Download className="size-4" />Baixar QR Code</button>
          </section>
        </div>
        <section id="cartaz" className="card-surface flex flex-col items-center gap-5 bg-card p-8 text-center">
          <img src={loja.bandeira.logo} alt={loja.bandeira.nome} className="h-16 w-auto object-contain" />
          <span className="text-body font-medium text-muted-foreground">{loja.unidade}</span>
          <h2 className="text-h1 text-foreground">Agende seus exames pelo celular</h2>
          <p className="text-body text-muted-foreground">Aponte a câmera para o código</p>
          {qr && <img src={qr} alt="QR Code do link de agendamento" className="aspect-square w-full max-w-72" />}
          <ul className="flex w-full flex-col gap-2">
            {exames.data?.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-4 py-3">
                <span className="text-body font-bold text-foreground">{e.nome}</span>
                <span className="flex items-center gap-2">
                  {e.selo_preparo && <span className="rounded-full bg-secondary px-3 py-1 text-label font-medium text-secondary-foreground">{e.selo_preparo}</span>}
                  <span className="text-body font-medium text-foreground">{formatarReais(Number(e.preco_padrao))}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="break-all text-body-sm text-foreground">{link}</p>
          {codigo.data && <p className="text-body font-bold text-foreground">Código de cadastro: {codigo.data}</p>}
          <span className="flex items-center gap-1 text-label text-muted-foreground">por <MarcaRadar tamanho={16} texto="text-label" /></span>
        </section>
      </div>
    </div>
  );
}
