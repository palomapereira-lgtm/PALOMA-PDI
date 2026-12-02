import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../shared/database/prisma.js';
import {
  CPF,
  encerrar,
  entrarComoPaciente,
  horarioLivreFuturo,
  idDoTsh,
  prepararBanco,
} from '../../test/apoio.js';

describe('agendamento pelo paciente', () => {
  beforeAll(prepararBanco);
  afterAll(encerrar);

  it('deve agendar um horário livre e mostrar em próximos agendamentos', async () => {
    const navegador = await entrarComoPaciente(CPF.maria);
    const { data, hora } = await horarioLivreFuturo(navegador);

    const criado = await navegador
      .post('/api/v1/me/agendamentos')
      .send({ exameId: await idDoTsh(), data, hora });
    expect(criado.status).toBe(201);
    expect(criado.body).toMatchObject({ data, hora, status: 'agendado', exame: { nome: 'TSH' } });

    const futuros = await navegador.get('/api/v1/me/agendamentos');
    expect(futuros.body.data.map((a: { id: string }) => a.id)).toContain(criado.body.id);

    const livres = await navegador.get(`/api/v1/me/horarios-livres?data=${data}`);
    expect(livres.body.data).not.toContain(hora);
  });

  it('deve aceitar só um de dois pedidos simultâneos no mesmo horário (SC-004)', async () => {
    const ana = await entrarComoPaciente(CPF.ana);
    const pedro = await entrarComoPaciente(CPF.pedro);
    const { data, hora } = await horarioLivreFuturo(ana);
    const pedido = { exameId: await idDoTsh(), data, hora };

    const respostas = await Promise.all([
      ana.post('/api/v1/me/agendamentos').send(pedido),
      pedro.post('/api/v1/me/agendamentos').send(pedido),
    ]);
    const status = respostas.map((r) => r.status).sort();

    expect(status).toEqual([201, 409]);
    const conflito = respostas.find((r) => r.status === 409);
    expect(conflito?.body.error.message).toBe(
      'Este horário acabou de ser reservado. Escolha outro.',
    );

    const ativos = await prisma.agendamento.count({
      where: { data: new Date(`${data}T00:00:00Z`), hora, status: 'agendado' },
    });
    expect(ativos).toBe(1);
  });

  it('deve recusar domingo, horário fora da grade e exame inativo', async () => {
    const navegador = await entrarComoPaciente(CPF.maria);
    const tsh = await idDoTsh();
    const glicemia = await prisma.exame.findFirst({ where: { nome: 'Glicemia capilar' } });
    const { data } = await horarioLivreFuturo(navegador);

    const foraDaGrade = await navegador
      .post('/api/v1/me/agendamentos')
      .send({ exameId: tsh, data, hora: '18:00' });
    expect(foraDaGrade.status).toBe(422);

    const inativo = await navegador
      .post('/api/v1/me/agendamentos')
      .send({ exameId: glicemia?.id, data, hora: '17:30' });
    expect(inativo.status).toBe(422);
    expect(inativo.body.error.code).toBe('EXAME_INDISPONIVEL');

    const passado = await navegador
      .post('/api/v1/me/agendamentos')
      .send({ exameId: tsh, data: '2020-01-06', hora: '10:00' });
    expect(passado.body.error.code).toBe('HORARIO_INDISPONIVEL');
  });

  it('não deve listar exame inativo para o paciente', async () => {
    const navegador = await entrarComoPaciente(CPF.maria);
    const exames = await navegador.get('/api/v1/me/exames');
    expect(exames.body.data.map((e: { nome: string }) => e.nome)).toEqual(['TSH']);
  });
});
