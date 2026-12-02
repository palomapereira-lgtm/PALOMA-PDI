/** Corpo de POST /api/v1/contas. `nascimento` em "AAAA-MM-DD". */
export type DadosConta = {
  nome: string;
  cpf: string;
  nascimento: string;
  celular: string;
  senha: string;
  codigo: string;
};
