import { Router } from 'express';
import { exigirPapel } from '../../shared/auth/sessao.js';
import { lojaAtual } from '../../shared/loja-atual.js';

type LojaComBandeira = Awaited<ReturnType<typeof lojaAtual>>;

const dadosPublicos = (loja: LojaComBandeira) => ({
  bandeira: {
    nome: loja.bandeira.nome,
    logoUrl: loja.bandeira.logoArquivo ? `/marca/${loja.bandeira.logoArquivo}` : null,
  },
  nome: loja.nome,
  endereco: loja.endereco,
  cidade: loja.cidade,
  uf: loja.uf,
});

/** `GET /loja`: público, sem o código de cadastro (corrige o ponto de atenção do Lovable — R5). */
export const lojaPublicaRouter = () => {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(dadosPublicos(await lojaAtual()));
  });
  return router;
};

/** `GET /farmacia/loja`: só farmacêutico, com o código de cadastro (tela Divulgar). */
export const lojaFarmaciaRouter = () => {
  const router = Router();
  router.get('/', exigirPapel('farmaceutico'), async (_req, res) => {
    const loja = await lojaAtual();
    res.json({ ...dadosPublicos(loja), codigoCadastro: loja.codigoCadastro });
  });
  return router;
};
