import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../shared/database/prisma.js';
import { CPF, encerrar, entrarComoPaciente, prepararBanco } from '../../test/apoio.js';

/** SC-005 / FR-005: o paciente A nunca obtém dados do paciente B, nem chamando a API direto. */
describe('isolamento entre pacientes', () => {
  beforeAll(prepararBanco);
  afterAll(encerrar);

  it('não deve entregar o comprovante de outro paciente', async () => {
    const atendimentoDaMaria = await prisma.atendimento.findFirst({
      where: { paciente: { cpf: CPF.maria } },
    });
    const ana = await entrarComoPaciente(CPF.ana);

    const resposta = await ana.get(`/api/v1/me/atendimentos/${atendimentoDaMaria?.id}/comprovante`);
    expect(resposta.status).toBe(404);
    expect(JSON.stringify(resposta.body)).not.toContain('Maria');
  });

  it('só lista os próprios resultados e agendamentos', async () => {
    const ana = await entrarComoPaciente(CPF.ana);
    const idDaAna = (await prisma.paciente.findFirst({ where: { cpf: CPF.ana } }))?.id;

    const resultados = await ana.get('/api/v1/me/atendimentos');
    const agendamentos = await ana.get('/api/v1/me/agendamentos');
    const deles = await prisma.atendimento.findMany({
      where: { id: { in: resultados.body.data.map((r: { id: string }) => r.id) } },
    });

    expect(resultados.body.data.length).toBe(4); // 3 TSH + 1 glicemia (spec 002)
    expect(deles.every((a) => a.pacienteId === idDaAna)).toBe(true);
    for (const a of agendamentos.body.data as { id: string }[]) {
      expect((await prisma.agendamento.findUnique({ where: { id: a.id } }))?.pacienteId).toBe(
        idDaAna,
      );
    }
  });

  it('não deve abrir ficha nem rotas da farmácia', async () => {
    const ana = await entrarComoPaciente(CPF.ana);
    const maria = await prisma.paciente.findFirst({ where: { cpf: CPF.maria } });

    expect((await ana.get(`/api/v1/farmacia/pacientes/${maria?.id}`)).status).toBe(403);
    expect((await ana.get('/api/v1/farmacia/pacientes')).status).toBe(403);
    expect((await ana.get('/api/v1/farmacia/painel')).status).toBe(403);
  });

  it('deve trazer referência e indicação nos resultados (spec 002)', async () => {
    const maria = await entrarComoPaciente(CPF.maria);
    const lista = (await maria.get('/api/v1/me/atendimentos')).body.data as {
      valorResultado: string;
      exame: { nome: string };
      indicacao: string | null;
      referencia: { min: string; max: string } | null;
    }[];
    const indicacao = (nome: string, valor: string) =>
      lista.find((r) => r.exame.nome === nome && r.valorResultado === valor)?.indicacao;

    expect(indicacao('TSH', '2.90')).toBe('dentro');
    expect(indicacao('TSH', '6.80')).toBe('acima');
    expect(indicacao('Vitamina D', '24.0')).toBe('abaixo');
    expect(lista[0]?.referencia).not.toBeNull();
  });

  it('o comprovante próprio mascara o CPF', async () => {
    const ana = await entrarComoPaciente(CPF.ana);
    const [primeiro] = (await ana.get('/api/v1/me/atendimentos')).body.data as { id: string }[];
    const comprovante = await ana.get(`/api/v1/me/atendimentos/${primeiro?.id}/comprovante`);

    expect(comprovante.status).toBe(200);
    expect(comprovante.body.paciente.cpfMascarado).toBe('***.654.321-**');
    expect(JSON.stringify(comprovante.body)).not.toContain(CPF.ana);
  });
});
