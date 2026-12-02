import { prisma } from './database/prisma.js';
import { AppError } from './errors/app-error.js';

/**
 * A v1 tem uma loja só (spec 001, premissas). Todas as operações usam a loja ativa
 * mais antiga. Quando houver multi-loja (v2), a loja virá da sessão ou do endereço.
 */
export const lojaAtual = async () => {
  const loja = await prisma.loja.findFirst({
    where: { deletedAt: null },
    orderBy: { createdAt: 'asc' },
    include: { bandeira: true },
  });
  if (!loja) throw new AppError('A loja ainda não foi cadastrada.', 503, 'LOJA_NAO_CONFIGURADA');
  return loja;
};
