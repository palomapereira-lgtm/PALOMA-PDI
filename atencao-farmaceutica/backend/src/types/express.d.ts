import type { SessaoAtual } from '../shared/auth/sessao.js';

declare global {
  namespace Express {
    interface Locals {
      validated?: unknown;
    }
    interface Request {
      sessao?: SessaoAtual;
    }
  }
}

export {};
