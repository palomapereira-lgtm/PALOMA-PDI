/** Resposta de GET /api/v1/loja (sem o código de cadastro). */
export type Loja = {
  bandeira: { nome: string; logoUrl: string | null };
  nome: string;
  endereco: string;
  cidade: string;
  uf: string;
};

export type EstadoLoja = {
  loja: Loja | null;
  isLoading: boolean;
  error: string | null;
  recarregar: () => void;
};
