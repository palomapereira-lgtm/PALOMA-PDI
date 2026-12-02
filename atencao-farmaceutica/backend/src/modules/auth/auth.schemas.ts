import { z } from 'zod';
import { somenteDigitos } from '../../shared/cpf.js';
import { requisicao } from '../../shared/schemas.js';

export const entrarPacienteRequest = requisicao({
  body: z
    .object({
      cpf: z.string().transform(somenteDigitos),
      senha: z.string().min(1).max(200),
    })
    .strict(),
});

export const entrarFarmaceuticoRequest = requisicao({
  body: z
    .object({
      email: z.string().trim().toLowerCase().max(200),
      senha: z.string().min(1).max(200),
    })
    .strict(),
});
