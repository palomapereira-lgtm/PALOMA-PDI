import { Radar } from "lucide-react";

export function RadarSignature({ prefix = true, className = "" }: { prefix?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-label font-medium text-brand ${className}`}>
      <Radar className="size-3.5 shrink-0" aria-hidden />
      {prefix ? "por Radar Saúde" : "Radar Saúde"}
    </span>
  );
}
