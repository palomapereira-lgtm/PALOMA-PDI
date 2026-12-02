import { TriangleAlert } from "lucide-react";

export function TestBanner() {
  return (
    <div
      role="status"
      className="sticky top-0 z-50 flex h-7 items-center justify-center gap-2 bg-warning-bg px-4 text-label font-medium text-warning-fg"
    >
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      <span>Versão de teste — dados fictícios</span>
    </div>
  );
}
