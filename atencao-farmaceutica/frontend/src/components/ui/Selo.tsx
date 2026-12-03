import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const variantesSelo = {
  info: "bg-secondary text-secondary-foreground",
  neutro: "bg-muted text-muted-foreground",
  alerta: "bg-warning text-warning-foreground",
  /** Etiqueta de apoio (ex.: passos do "Como funciona"). */
  contorno: "border border-border bg-card text-muted-foreground",
} as const;

type SeloProps = {
  variant?: keyof typeof variantesSelo;
  className?: string;
  children: ReactNode;
};

/** Pílula de texto curto: "Crônico", "Tem conta no app", "Sem jejum"… */
export function Selo({ variant = "info", className, children }: SeloProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-label font-medium whitespace-nowrap",
        variantesSelo[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
