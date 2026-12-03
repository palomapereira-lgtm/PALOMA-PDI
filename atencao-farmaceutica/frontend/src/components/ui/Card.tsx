import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

/** Superfície branca com borda e sombra (card-surface do Radar). Aceita atributos de `<div>`. */
export type CardProps = ComponentPropsWithoutRef<"div">;

export function Card({ className, ...rest }: CardProps) {
  return <div className={cn("rounded-xl border border-border bg-card shadow-card", className)} {...rest} />;
}
