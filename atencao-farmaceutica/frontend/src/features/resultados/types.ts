/** Item de GET /api/v1/me/atendimentos. Decimais chegam como texto com ponto ("2.90"). */
export type ResultadoResumo = {
  id: string;
  realizadoEm: string;
  valorResultado: string;
  exame: { id: string; nome: string; unidade: string; casasDecimais: number };
};
