import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../shared/database/prisma.js';
import { recarregarSeed } from '../seed/recarregar.js';

// Valores só para o banco de teste; no Compose os do .env têm prioridade.
process.env.SEED_SENHA_FARMACEUTICO ||= 'farma-teste-123';
process.env.SEED_SENHA_PACIENTES ||= 'paciente-teste-123';
process.env.SEED_CODIGO_CADASTRO ||= 'TESTE-0001';

export const SENHA_PACIENTES = () => process.env.SEED_SENHA_PACIENTES ?? '';
export const SENHA_FARMACEUTICO = () => process.env.SEED_SENHA_FARMACEUTICO ?? '';
export const CODIGO = () => process.env.SEED_CODIGO_CADASTRO ?? '';

/** CPFs fictícios do seed. */
export const CPF = {
  maria: '12345678909',
  ana: '98765432100',
  pedro: '52998224725',
  jose: '11144477735',
  lucia: '39053344705',
} as const;

export const prepararBanco = () => recarregarSeed();

export const encerrar = () => prisma.$disconnect();

/** Agente HTTP que guarda o cookie de sessão. */
export const novoNavegador = () => request.agent(app);

export const entrarComoPaciente = async (cpf: string, senha = SENHA_PACIENTES()) => {
  const navegador = novoNavegador();
  const resposta = await navegador.post('/api/v1/auth/paciente/entrar').send({ cpf, senha });
  if (resposta.status !== 204) throw new Error(`login do paciente falhou: ${resposta.status}`);
  return navegador;
};

export const entrarComoFarmaceutico = async () => {
  const navegador = novoNavegador();
  const resposta = await navegador
    .post('/api/v1/auth/farmaceutico/entrar')
    .send({ email: 'farmaceutico@demo.com', senha: SENHA_FARMACEUTICO() });
  if (resposta.status !== 204) throw new Error(`login do farmacêutico falhou: ${resposta.status}`);
  return navegador;
};

/** Primeiro dia útil a partir de amanhã que ainda tem horário livre, e um horário livre dele. */
export const horarioLivreFuturo = async (navegador: ReturnType<typeof novoNavegador>) => {
  const dias = await navegador.get('/api/v1/me/dias-disponiveis');
  const dia = (dias.body.data as { data: string; temHorarioLivre: boolean }[]).find(
    (d, i) => i > 0 && d.temHorarioLivre,
  );
  if (!dia) throw new Error('sem dia livre');
  const horas = await navegador.get(`/api/v1/me/horarios-livres?data=${dia.data}`);
  return { data: dia.data, hora: (horas.body.data as string[])[0] ?? '' };
};

export const idDoTsh = async () => {
  const exame = await prisma.exame.findFirst({ where: { nome: 'TSH' } });
  if (!exame) throw new Error('TSH não encontrado');
  return exame.id;
};
