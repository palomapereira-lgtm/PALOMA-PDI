import QRCode from "qrcode";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/toastContexto";
import { api, mensagemDeErro } from "@/lib/api";
import { AVISO_ACAO_DESATIVADA, LINK_DEMO, MODO_DEMO } from "@/lib/modoDemo";
import { textoDivulgacao } from "../textoDivulgacao";
import type { ExameDoCartaz, LojaDaFarmacia } from "../types";

const NOME_ARQUIVO_QR = "qrcode-radar-saude.png";
const OPCOES_QR = { width: 1024, margin: 2, color: { dark: "#061938", light: "#FFFFFF" } } as const;

async function copiarParaAreaDeTransferencia(texto: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(texto);
    return;
  }
  // Endereço sem HTTPS (ex.: IP da rede local): o navegador não libera a API nova.
  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copiou = document.execCommand("copy");
  area.remove();
  if (!copiou) throw new Error("copiar");
}

/** Dados da loja, exames ativos, link do app, QR Code e as ações de copiar, baixar e imprimir. */
export function useDivulgar() {
  const { mostrar } = useToast();
  const [loja, setLoja] = useState<LojaDaFarmacia | null>(null);
  const [exames, setExames] = useState<ExameDoCartaz[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [qrCode, setQrCode] = useState("");
  const link = MODO_DEMO ? LINK_DEMO : `${window.location.origin}/`;

  useEffect(() => {
    const controle = new AbortController();
    setError(null);
    Promise.all([
      api.get<LojaDaFarmacia>("/farmacia/loja", controle.signal),
      api.get<{ data: ExameDoCartaz[] }>("/farmacia/exames?incluirInativos=false", controle.signal),
    ])
      .then(([dadosLoja, dadosExames]) => {
        setLoja(dadosLoja);
        setExames([...dadosExames.data].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")));
      })
      .catch((erro: unknown) => {
        if (!controle.signal.aborted) setError(mensagemDeErro(erro));
      });
    return () => controle.abort();
  }, [tentativa]);

  useEffect(() => {
    let isAtivo = true;
    QRCode.toDataURL(link, OPCOES_QR)
      .then((url) => {
        if (isAtivo) setQrCode(url);
      })
      .catch(() => {
        if (isAtivo) setQrCode("");
      });
    return () => {
      isAtivo = false;
    };
  }, [link]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);
  const texto = loja ? textoDivulgacao(loja.bandeira.nome, link, loja.codigoCadastro) : "";

  async function copiar(conteudo: string, aviso: string) {
    if (MODO_DEMO) {
      mostrar(AVISO_ACAO_DESATIVADA, "info");
      return;
    }
    try {
      await copiarParaAreaDeTransferencia(conteudo);
      mostrar(aviso);
    } catch {
      mostrar("Não foi possível copiar.", "erro");
    }
  }

  function baixarQrCode() {
    if (!qrCode) return;
    if (MODO_DEMO) {
      mostrar(AVISO_ACAO_DESATIVADA, "info");
      return;
    }
    const ancora = document.createElement("a");
    ancora.href = qrCode;
    ancora.download = NOME_ARQUIVO_QR;
    ancora.click();
  }

  return {
    loja,
    exames,
    isLoading: !loja && !error,
    error,
    recarregar,
    link,
    texto,
    qrCode,
    copiarLink: () => void copiar(link, "Link copiado."),
    copiarTexto: () => void copiar(texto, "Texto copiado."),
    baixarQrCode,
    imprimirCartaz: () => (MODO_DEMO ? mostrar(AVISO_ACAO_DESATIVADA, "info") : window.print()),
  };
}
