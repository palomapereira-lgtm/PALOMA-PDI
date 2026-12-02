import { z } from 'zod';
import { somenteDigitos } from '../../shared/cpf.js';
import { requisicao } from '../../shared/schemas.js';

/**
 * Formato básico na borda; as regras com mensagem de negócio (CPF, celular, código)
 * ficam no service, com os textos exatos do Lovable (referencia/LOVABLE.md §2.3).
 */
export const criarContaBody = z
  .object({
    nome: z.string().trim().max(120),
    cpf: z.string().max(20).transform(somenteDigitos),
    nascimento: z.string().max(10),
    celular: z.string().max(20).transform(somenteDigitos),
    senha: z.string().max(200),
    codigo: z.string().max(60),
  })
  .strict();

export type CriarContaInput = z.infer<typeof criarContaBody>;

export const criarContaRequest = requisicao({ body: criarContaBody });
