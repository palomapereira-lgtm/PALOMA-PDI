import { z } from 'zod';
import { cpfValido, somenteDigitos } from './cpf.js';
import { dataValida } from './tempo.js';

export const vazio = z.object({}).strict();

export const idSchema = z.object({ id: z.string().uuid() }).strict();

export const dataSchema = z.string().refine(dataValida, 'Data inválida');

export const horaSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora inválida');

export const cpfSchema = z.string().transform(somenteDigitos).refine(cpfValido, 'CPF inválido.');

export const paginacaoSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

/** Monta o schema de requisição (body/params/query) usado pelo middleware `validate`. */
export const requisicao = <
  B extends z.ZodType = typeof vazio,
  P extends z.ZodType = typeof vazio,
  Q extends z.ZodType = typeof vazio,
>(partes: {
  body?: B;
  params?: P;
  query?: Q;
}) =>
  z.object({
    body: (partes.body ?? vazio.default({})) as B,
    params: (partes.params ?? vazio.default({})) as P,
    query: (partes.query ?? vazio.default({})) as Q,
  });
