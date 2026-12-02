import { Radar } from "lucide-react";
import { cn } from "@/lib/cn";

type RadarSignatureProps = {
  hasPrefix?: boolean;
  className?: string;
};

/** Assinatura "por Radar Saúde". */
export function RadarSignature({ hasPrefix = true, className }: RadarSignatureProps) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-label font-medium text-brand", className)}>
      <Radar className="size-3.5 shrink-0" aria-hidden />
      {hasPrefix ? "por Radar Saúde" : "Radar Saúde"}
    </span>
  );
}
