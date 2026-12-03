import { useId, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Campo de texto com rótulo, dica e erro. Aceita os atributos nativos de `<input>`
 * (value, onChange, type, inputMode, placeholder, required, autoComplete…).
 */
export type TextFieldProps = Omit<ComponentPropsWithoutRef<"input">, "id"> & {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, id, hint, error, className, ...rest }: TextFieldProps) {
  const gerado = useId();
  const campoId = id ?? gerado;
  const dicaId = hint ? `${campoId}-dica` : undefined;
  const erroId = error ? `${campoId}-erro` : undefined;
  const descritoPor = [dicaId, erroId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={campoId} className="text-body-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={campoId}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor}
        className={cn(
          "min-h-12 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-body text-foreground",
          "placeholder:text-subtle-foreground",
          "outline-none focus:border-primary focus:ring-2 focus:ring-highlight",
          "disabled:cursor-not-allowed disabled:bg-muted",
          "aria-invalid:border-destructive",
        )}
        {...rest}
      />
      {hint && (
        <p id={dicaId} className="text-label text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={erroId} className="text-body-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
