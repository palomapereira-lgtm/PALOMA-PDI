import type { Indicacao, Referencia } from "@/lib/referencia";

/** Quem abre a Declaração: define qual endpoint é usado. */
export type OrigemComprovante = "paciente" | "farmacia";

/** Resposta de GET /api/v1/{me|farmacia}/atendimentos/:id/comprovante. */
export type DadosComprovante = {
  loja: { bandeira: string; logoUrl: string | null; nome: string; endereco: string };
  paciente: { nome: string; cpfMascarado: string; nascimento: string };
  servico: {
    descricao: string;
    exame: string;
    valorResultado: string;
    unidade: string;
    /** Spec 002: referência vigente do exame e a comparação (null = exame sem referência). */
    referencia: Referencia | null;
    indicacao: Indicacao | null;
    realizadoEm: string;
    observacao: string | null;
  };
  farmaceutico: { nome: string; registro: string };
};
