import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  CODIGO,
  CPF,
  encerrar,
  entrarComoFarmaceutico,
  entrarComoPaciente,
  novoNavegador,
  prepararBanco,
} from '../../test/apoio.js';

describe('login e criação de conta', () => {
  beforeAll(prepararBanco);
  afterAll(encerrar);

  it('deve entrar como paciente com CPF mascarado e responder quem é', async () => {
    const navegador = await entrarComoPaciente('123.456.789-09');
    const eu = await navegador.get('/api/v1/auth/eu');

    expect(eu.status).toBe(200);
    expect(eu.body).toEqual({ papel: 'paciente', nome: 'Maria Aparecida Souza' });
  });

  it('deve recusar senha errada com mensagem genérica', async () => {
    const resposta = await novoNavegador()
      .post('/api/v1/auth/paciente/entrar')
      .send({ cpf: CPF.maria, senha: 'errada-123' });

    expect(resposta.status).toBe(401);
    expect(resposta.body.error.message).toBe('CPF ou senha inválidos');
  });

  it('deve encerrar a sessão ao sair', async () => {
    const navegador = await entrarComoPaciente(CPF.ana);
    await navegador.post('/api/v1/auth/sair').send({});

    expect((await navegador.get('/api/v1/auth/eu')).status).toBe(401);
  });

  it('deve barrar paciente na área da farmácia e farmacêutico na área do paciente', async () => {
    const paciente = await entrarComoPaciente(CPF.pedro);
    const farmaceutico = await entrarComoFarmaceutico();

    expect((await paciente.get('/api/v1/farmacia/loja')).status).toBe(403);
    expect((await farmaceutico.get('/api/v1/me')).status).toBe(403);
    expect((await farmaceutico.get('/api/v1/farmacia/loja')).body.codigoCadastro).toBe(CODIGO());
  });

  it('não deve expor o código de cadastro na rota pública da loja', async () => {
    const resposta = await novoNavegador().get('/api/v1/loja');
    expect(resposta.status).toBe(200);
    expect(resposta.body).not.toHaveProperty('codigoCadastro');
  });

  it('deve criar conta nova e já entrar', async () => {
    const navegador = novoNavegador();
    const criada = await navegador.post('/api/v1/contas').send({
      nome: 'Carla Mendes',
      cpf: '871.264.660-13',
      nascimento: '1990-05-10',
      celular: '(11) 98765-0009',
      senha: 'minha-senha',
      codigo: CODIGO().toLowerCase(),
    });

    expect(criada.status).toBe(201);
    expect((await navegador.get('/api/v1/me')).body).toEqual({ nome: 'Carla Mendes' });
  });

  it('deve ligar a conta ao cadastro de balcão só com a mesma data de nascimento', async () => {
    const base = {
      nome: 'José Carlos Lima',
      cpf: CPF.jose,
      celular: '11987650004',
      senha: 'senha-jose',
      codigo: CODIGO(),
    };

    const errada = await novoNavegador()
      .post('/api/v1/contas')
      .send({ ...base, nascimento: '1960-01-01' });
    expect(errada.status).toBe(422);
    expect(errada.body.error.message).toBe(
      'A data de nascimento não confere com o cadastro da farmácia.',
    );

    const certa = await novoNavegador()
      .post('/api/v1/contas')
      .send({ ...base, nascimento: '1959-07-25' });
    expect(certa.status).toBe(201);

    const repetida = await novoNavegador()
      .post('/api/v1/contas')
      .send({ ...base, nascimento: '1959-07-25' });
    expect(repetida.status).toBe(409);
    expect(repetida.body.error.message).toBe('Este CPF já tem conta. Entre com sua senha.');
  });

  it('deve recusar código de cadastro errado sem criar nada', async () => {
    const resposta = await novoNavegador().post('/api/v1/contas').send({
      nome: 'Lúcia Ferreira',
      cpf: CPF.lucia,
      nascimento: '1974-01-30',
      celular: '11987650005',
      senha: 'senha-lucia',
      codigo: 'ERRADO',
    });

    expect(resposta.status).toBe(422);
    expect(resposta.body.error.message).toBe(
      'Código de cadastro inválido. Peça o código na farmácia.',
    );
    expect(
      (
        await novoNavegador()
          .post('/api/v1/auth/paciente/entrar')
          .send({ cpf: CPF.lucia, senha: 'senha-lucia' })
      ).status,
    ).toBe(401);
  });
});
