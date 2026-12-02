import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";

type DialogProps = {
  isOpen: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const SELETOR_FOCAVEL =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Diálogo de confirmação. Escape fecha, o foco fica preso dentro dele
 * e volta para o elemento que o abriu quando fecha.
 */
export function Dialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = "Voltar",
  isDestructive = false,
  isBusy = false,
  onConfirm,
  onCancel,
}: DialogProps) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  const descricaoId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const primeiro = caixaRef.current?.querySelector<HTMLElement>(SELETOR_FOCAVEL);
    primeiro?.focus();
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflowAnterior;
      anterior?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  function handleKeyDown(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Escape") {
      evento.stopPropagation();
      onCancel();
      return;
    }
    if (evento.key !== "Tab" || !caixaRef.current) return;
    const focaveis = Array.from(caixaRef.current.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) return;
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 p-4" data-nao-imprimir>
      <div
        ref={caixaRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={description ? descricaoId : undefined}
        onKeyDown={handleKeyDown}
        className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-card"
      >
        <h2 id={tituloId} className="text-h3 text-foreground">
          {title}
        </h2>
        {description && (
          <p id={descricaoId} className="text-body-sm text-muted-foreground">
            {description}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onCancel} disabled={isBusy}>
            {cancelLabel}
          </Button>
          <Button variant={isDestructive ? "destructive" : "primary"} onClick={onConfirm} disabled={isBusy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
