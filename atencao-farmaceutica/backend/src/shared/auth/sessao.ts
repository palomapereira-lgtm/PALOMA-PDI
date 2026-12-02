import { createHash, randomBytes } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../database/prisma.js';
import { AppError } from '../errors/app-error.js';
import { COOKIE_SESSAO, lerCookie } from './cookies.js';

export type Papel = 'paciente' | 'farmaceutico';

export type SessaoAtual = {
  usuarioId: string;
  papel: Papel;
  nome: string;
  /** Só para paciente: o cadastro de paciente ligado à conta. */
  pacienteId: string | null;
  tokenHash: string;
};

/** Validade da sessão por papel (research.md R4). */
const VALIDADE_MS: Record<Papel, number> = {
  paciente: 7 * 24 * 60 * 60 * 1000,
  farmaceutico: 12 * 60 * 60 * 1000,
};

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const criarSessao = async (usuarioId: string, papel: Papel, agora = new Date()) => {
  const token = randomBytes(32).toString('base64url');
  const expiraEm = new Date(agora.getTime() + VALIDADE_MS[papel]);
  await prisma.sessao.create({ data: { usuarioId, tokenHash: hashToken(token), expiraEm } });
  return { token, expiraEm };
};

export const encerrarSessao = async (tokenHash: string) => {
  await prisma.sessao.deleteMany({ where: { tokenHash } });
};

/** Lê o cookie e, se a sessão for válida, preenche `req.sessao`. Nunca bloqueia. */
export const carregarSessao = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = lerCookie(req, COOKIE_SESSAO);
    if (!token) return next();

    const tokenHash = hashToken(token);
    const sessao = await prisma.sessao.findUnique({
      where: { tokenHash },
      include: { usuario: { include: { paciente: { select: { id: true, deletedAt: true } } } } },
    });

    if (!sessao || sessao.expiraEm <= new Date() || sessao.usuario.deletedAt) {
      if (sessao) await encerrarSessao(tokenHash);
      return next();
    }

    const paciente = sessao.usuario.paciente;
    req.sessao = {
      usuarioId: sessao.usuario.id,
      papel: sessao.usuario.papel,
      nome: sessao.usuario.nome,
      pacienteId: paciente && !paciente.deletedAt ? paciente.id : null,
      tokenHash,
    };
    next();
  } catch (erro) {
    next(erro);
  }
};

export class NaoAutenticadoError extends AppError {
  constructor() {
    super('Entre na sua conta para continuar.', 401, 'NAO_AUTENTICADO');
  }
}

export class SemPermissaoError extends AppError {
  constructor() {
    super('Você não tem acesso a esta área.', 403, 'SEM_PERMISSAO');
  }
}

/** Libera a rota só para o papel indicado (substitui as regras de acesso do Supabase — R5). */
export const exigirPapel = (papel: Papel) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.sessao) return next(new NaoAutenticadoError());
  if (req.sessao.papel !== papel) return next(new SemPermissaoError());
  if (papel === 'paciente' && !req.sessao.pacienteId) return next(new SemPermissaoError());
  next();
};

/** Sessão de quem já passou por `exigirPapel`. */
export const sessaoDe = (req: Request): SessaoAtual => {
  if (!req.sessao) throw new NaoAutenticadoError();
  return req.sessao;
};

/** Paciente da sessão (o id nunca vem do navegador — R5). */
export const pacienteDaSessao = (req: Request): string => {
  const id = sessaoDe(req).pacienteId;
  if (!id) throw new SemPermissaoError();
  return id;
};
