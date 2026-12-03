import { Printer, RotateCw, X } from "lucide-react";
import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Carregando } from "@/components/ui/Carregando";
import { useToast } from "@/components/ui/toastContexto";
import { AVISO_ACAO_DESATIVADA, MODO_DEMO } from "@/lib/modoDemo";
import { useComprovante } from "../hooks/useComprovante";
import type { OrigemComprovante } from "../types";
import { ConteudoDeclaracao } from "./ConteudoDeclaracao";

export type DeclaracaoProps = {
  origem: OrigemComprovante;
  atendimentoId: string;
  onFechar: () => void;
};

const SELETOR_FOCAVEL =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * "Declaração de Serviço Farmacêutico" em tela cheia, na largura de uma folha A4.
 * Escape fecha; o foco fica dentro e volta para quem abriu. Na impressão só a folha sai.
 */
export function Declaracao({ origem, atendimentoId, onFechar }: DeclaracaoProps) {
  const { data, isLoading, error, isNaoEncontrado, recarregar } = useComprovante(origem, atendimentoId);
  const caixaRef = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  const { mostrar } = useToast();

  useEffect(() => {
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    caixaRef.current?.focus();
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflowAnterior;
      anterior?.focus();
    };
  }, []);

  function handleKeyDown(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Escape") {
      evento.stopPropagation();
      onFechar();
      return;
    }
    if (evento.key !== "Tab" || !caixaRef.current) return;
    const focaveis = Array.from(caixaRef.current.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) return;
    if (evento.shiftKey && (document.activeElement === primeiro || document.activeElement === caixaRef.current)) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  function renderizarConteudo() {
    if (isLoading) return <Carregando />;
    if (isNaoEncontrado || (!error && !data)) {
      return <p className="text-body-sm text-muted-foreground">Comprovante não encontrado.</p>;
    }
    if (error || !data) {
      return (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-md bg-warning px-4 py-3" data-nao-imprimir>
          <p className="text-body-sm text-warning-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={recarregar}>
            <RotateCw className="size-4" aria-hidden />
            Tentar de novo
          </Button>
        </div>
      );
    }
    return <ConteudoDeclaracao dados={data} tituloId={tituloId} />;
  }

  return createPortal(
    <div
      ref={caixaRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={data ? tituloId : undefined}
      aria-label={data ? undefined : "Declaração de Serviço Farmacêutico"}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      data-imprimir
      className="fixed inset-0 z-[60] overflow-y-auto bg-background outline-none"
    >
      <div className="mx-auto flex w-full max-w-[210mm] flex-col gap-4 p-4 md:p-8 print:max-w-none print:p-0">
        <div className="flex flex-wrap justify-end gap-2" data-nao-imprimir>
          <Button size="sm" onClick={() => (MODO_DEMO ? mostrar(AVISO_ACAO_DESATIVADA, "info") : window.print())} disabled={!data}>
            <Printer className="size-4" aria-hidden />
            Imprimir / salvar PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={onFechar}>
            <X className="size-4" aria-hidden />
            Fechar
          </Button>
        </div>
        {renderizarConteudo()}
      </div>
    </div>,
    document.body,
  );
}
