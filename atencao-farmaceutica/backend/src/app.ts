import express from 'express';
import { pinoHttp } from 'pino-http';
import { carregarSessao } from './shared/auth/sessao.js';
import { prisma } from './shared/database/prisma.js';
import { logger } from './shared/logger.js';
import { errorHandler } from './shared/middlewares/error-handler.js';
import { exigirJson } from './shared/middlewares/exigir-json.js';
import { requestId } from './shared/middlewares/request-id.js';
import { agendaRouter } from './modules/agendamentos/agenda.routes.js';
import { atendimentosFarmaciaRouter } from './modules/atendimentos/atendimentos.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { contasRouter } from './modules/contas/contas.routes.js';
import { examesFarmaciaRouter } from './modules/exames/exames.routes.js';
import { lojaFarmaciaRouter, lojaPublicaRouter } from './modules/loja/loja.routes.js';
import { pacienteRouter } from './modules/paciente/paciente.routes.js';
import { pacientesRouter } from './modules/pacientes/pacientes.routes.js';
import { painelRouter } from './modules/painel/painel.routes.js';

export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 'loopback, linklocal, uniquelocal');
  app.use(express.json({ limit: '50kb' }));
  app.use(requestId);
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.id,
      // Nunca registrar cookie de sessão nem senha nos logs.
      redact: ['req.headers.cookie', 'res.headers["set-cookie"]'],
    }),
  );

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/health/ready', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok' });
    } catch (error) {
      logger.warn({ err: error }, 'readiness check failed');
      res.status(503).json({
        error: { code: 'NOT_READY', message: 'Banco indisponível', details: [] },
      });
    }
  });

  const api = express.Router();
  api.use(exigirJson);
  api.use(carregarSessao);
  api.use('/auth', authRouter());
  api.use('/contas', contasRouter());
  api.use('/loja', lojaPublicaRouter());
  api.use('/me', pacienteRouter());
  api.use('/farmacia/loja', lojaFarmaciaRouter());
  api.use('/farmacia/exames', examesFarmaciaRouter());
  api.use('/farmacia/pacientes', pacientesRouter());
  api.use('/farmacia/atendimentos', atendimentosFarmaciaRouter());
  api.use('/farmacia/painel', painelRouter());
  api.use('/farmacia', agendaRouter());
  app.use('/api/v1', api);

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Rota não encontrada', details: [] },
    });
  });

  app.use(errorHandler);
  return app;
};

export const app = createApp();
