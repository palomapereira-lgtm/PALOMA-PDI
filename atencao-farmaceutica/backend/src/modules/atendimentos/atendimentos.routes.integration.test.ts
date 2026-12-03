import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../shared/database/prisma.js';
import { hojeEmBrasilia } from '../../shared/tempo.js';
import {
  CPF,
  encerrar,
  entrarComoFarmaceutico,
  entrarComoPaciente,
  prepararBanco,
} from '../../test/apoio.js';

const agendamentoDeHoje = async (cpf: string) => {
  const a = await prisma.agendamento.findFirst({
    where: {
      paciente: { cpf },
      status: 'agendado',
      data: new Date(`${hojeEmBrasilia()}T00:00:00Z`),
    },
  });
  if (!a) throw new Error('agendamento de hoje não encontrado');
  return a;
};

describe('atendimento pelo farmacêutico', () => {
  beforeAll(prepararBanco);
  afterAll(encerrar);

  it('deve mostrar a agenda do dia com contadores', async () => {
    const farmacia = await entrarComoFarmaceutico();
    const agenda = await farmacia.get(`/api/v1/farmacia/agenda?data=${hojeEmBrasilia()}`);

    expect(agenda.status).toBe(200);
    expect(agenda.body.contadores).toEqual({ agendados: 4, realizados: 1, naoCompareceram: 0 });
  });

  it('deve registrar o resultado, marcar "realizado" e o paciente passar a ver (História 2)', async () => {
    const farmacia = await entrarComoFarmaceutico();
    const agendamento = await agendamentoDeHoje(CPF.ana);

    const registrado = await farmacia.post('/api/v1/farmacia/atendimentos').send({
      pacienteId: agendamento.pacienteId,
      agendamentoId: agendamento.id,
      exameId: agendamento.exameId,
      realizadoEm: new Date(Date.now() - 60_000).toISOString(),
      valorResultado: '2,345',
      valorCobrado: '40,00',
    });
    expect(registrado.status).toBe(201);
    expect(registrado.body.valorResultado).toBe('2.35');

    const depois = await prisma.agendamento.findUnique({ where: { id: agendamento.id } });
    expect(depois?.status).toBe('realizado');

    const ana = await entrarComoPaciente(CPF.ana);
    const resultados = await ana.get('/api/v1/me/atendimentos');
    expect(resultados.body.data[0]).toMatchObject({
      id: registrado.body.id,
      valorResultado: '2.35',
    });
    expect(resultados.body.data[0]).not.toHaveProperty('valorCobrado');

    // Excluir volta o agendamento para "agendado".
    expect(
      (await farmacia.delete(`/api/v1/farmacia/atendimentos/${registrado.body.id}`)).status,
    ).toBe(204);
    expect((await prisma.agendamento.findUnique({ where: { id: agendamento.id } }))?.status).toBe(
      'agendado',
    );
  });

  it('deve recusar resultado fora da faixa com a mensagem do exame', async () => {
    const farmacia = await entrarComoFarmaceutico();
    const agendamento = await agendamentoDeHoje(CPF.pedro);
    const resposta = await farmacia.post('/api/v1/farmacia/atendimentos').send({
      pacienteId: agendamento.pacienteId,
      agendamentoId: agendamento.id,
      exameId: agendamento.exameId,
      realizadoEm: new Date().toISOString(),
      valorResultado: '150',
      valorCobrado: '40',
    });
    expect(resposta.status).toBe(422);
    expect(resposta.body.error.message).toBe('O resultado deve estar entre 0,01 e 100,00 mUI/L.');
  });

  it('deve marcar falta e cancelar só a partir de "agendado"', async () => {
    const farmacia = await entrarComoFarmaceutico();
    const jose = await agendamentoDeHoje(CPF.jose);
    const url = `/api/v1/farmacia/agendamentos/${jose.id}/status`;

    expect((await farmacia.patch(url).send({ status: 'cancelado' })).status).toBe(200);
    expect((await farmacia.patch(url).send({ status: 'nao_compareceu' })).status).toBe(409);
  });

  it('deve calcular o painel e cadastrar paciente de balcão sem CPF repetido', async () => {
    const farmacia = await entrarComoFarmaceutico();
    const painel = await farmacia.get('/api/v1/farmacia/painel?periodo=30dias');
    expect(painel.status).toBe(200);
    // 30 dias do seed: 8 TSH (R$ 40), 2 glicemias (R$ 10) e 2 vitaminas D (R$ 60).
    expect(painel.body.examesRealizados).toBe(12);
    expect(painel.body.faturamento).toBe('460.00');

    const repetido = await farmacia.post('/api/v1/farmacia/pacientes').send({
      nome: 'Outra Maria',
      cpf: CPF.maria,
      nascimento: '1970-01-01',
      cronico: false,
    });
    expect(repetido.status).toBe(409);
    expect(repetido.body.error.message).toBe('Já existe um paciente com este CPF.');

    const busca = await farmacia.get('/api/v1/farmacia/pacientes?busca=jose');
    expect(busca.body.data.map((p: { nome: string }) => p.nome)).toEqual(['José Carlos Lima']);
  });
});
