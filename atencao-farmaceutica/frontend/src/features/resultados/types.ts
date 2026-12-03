import type { Indicacao, Referencia } from "@/lib/referencia";

/** Item de GET /api/v1/me/atendimentos. Decimais chegam como texto com ponto ("2.90"). */
export type ResultadoResumo = {
  id: string;
  realizadoEm: string;
  valorResultado: string;
  exame: { id: string; nome: string; unidade: string; casasDecimais: number };
  /** Spec 002: referência vigente do exame (null = exame sem referência). */
  referencia: Referencia | null;
  indicacao: Indicacao | null;
};
