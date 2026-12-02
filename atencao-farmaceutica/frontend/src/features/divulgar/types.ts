/** Resposta de GET /farmacia/loja (inclui o código de cadastro). */
export type LojaDaFarmacia = {
  bandeira: { nome: string; logoUrl: string | null };
  nome: string;
  endereco: string;
  cidade: string;
  uf: string;
  codigoCadastro: string | null;
};

/** Exame ativo, como aparece no cartaz. */
export type ExameDoCartaz = {
  id: string;
  nome: string;
  seloPreparo: string | null;
  precoPadrao: string;
};
