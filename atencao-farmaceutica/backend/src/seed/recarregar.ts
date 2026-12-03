/**
 * Recria os dados FICTÍCIOS de demonstração (spec 001, FR-023; research.md R11).
 * Igual ao seed do Lovable (referencia/LOVABLE.md §6), com datas relativas a hoje.
 * Senhas e código de cadastro vêm do .env — nunca do repositório (FR-024).
 *
 * Uso: docker compose exec api npm run seed
 * Apaga e recria SÓ as tabelas deste app (pacientes, agendamentos, atendimentos,
 * usuários, sessões, exames, loja, bandeira) do banco configurado em DATABASE_URL.
 */
import { gerarHashSenha } from '../shared/auth/senha.js';
import { prisma } from '../shared/database/prisma.js';
import { logger } from '../shared/logger.js';
import {
  diaDaSemana,
  hojeEmBrasilia,
  instanteDe,
  paraColunaData,
  somarDias,
} from '../shared/tempo.js';

const obrigatoria = (nome: string, minimo = 6) => {
  const valor = process.env[nome]?.trim() ?? '';
  if (valor.length < minimo) {
    throw new Error(`Defina ${nome} no .env (mínimo ${minimo} caracteres) antes de rodar o seed.`);
  }
  return valor;
};

type ChaveExame = 'tsh' | 'glic' | 'vitd';

type PacienteSeed = {
  chave: string;
  nome: string;
  cpf: string;
  nascimento: string;
  celular: string | null;
  cronico: boolean;
  temConta: boolean;
};

const PACIENTES: PacienteSeed[] = [
  {
    chave: 'maria',
    nome: 'Maria Aparecida Souza',
    cpf: '12345678909',
    nascimento: '1968-03-12',
    celular: '11987650001',
    cronico: true,
    temConta: true,
  },
  {
    chave: 'ana',
    nome: 'Ana Beatriz Rocha',
    cpf: '98765432100',
    nascimento: '1985-09-04',
    celular: '11987650002',
    cronico: false,
    temConta: true,
  },
  {
    chave: 'pedro',
    nome: 'Pedro Henrique Alves',
    cpf: '52998224725',
    nascimento: '1992-11-20',
    celular: '11987650003',
    cronico: false,
    temConta: true,
  },
  {
    chave: 'jose',
    nome: 'José Carlos Lima',
    cpf: '11144477735',
    nascimento: '1959-07-25',
    celular: '11987650004',
    cronico: true,
    temConta: false,
  },
  {
    chave: 'lucia',
    nome: 'Lúcia Ferreira',
    cpf: '39053344705',
    nascimento: '1974-01-30',
    celular: null,
    cronico: false,
    temConta: false,
  },
];

/** [paciente, exame, dias atrás, hora, resultado] — atendimentos realizados. */
const REALIZADOS: [string, ChaveExame, number, string, string][] = [
  ['maria', 'tsh', 170, '09:00', '6.80'],
  ['maria', 'tsh', 120, '10:30', '5.20'],
  ['maria', 'tsh', 75, '08:30', '4.10'],
  ['maria', 'tsh', 20, '15:00', '3.60'],
  ['maria', 'tsh', 0, '08:00', '2.90'],
  ['jose', 'tsh', 160, '11:00', '8.40'],
  ['jose', 'tsh', 100, '09:30', '6.10'],
  ['jose', 'tsh', 25, '14:30', '4.50'],
  ['jose', 'tsh', 10, '10:00', '3.80'],
  ['ana', 'tsh', 140, '16:00', '1.85'],
  ['ana', 'tsh', 28, '13:30', '2.10'],
  ['ana', 'tsh', 5, '09:00', '1.95'],
  ['pedro', 'tsh', 90, '17:00', '2.40'],
  ['pedro', 'tsh', 15, '11:30', '2.70'],
  ['lucia', 'tsh', 3, '10:30', '3.10'],
  // Spec 002: glicemia e vitamina D, com casos abaixo, dentro e acima da referência.
  ['maria', 'vitd', 6, '14:00', '24.0'],
  ['ana', 'glic', 6, '08:00', '92'],
  ['jose', 'glic', 4, '08:30', '112'],
  ['pedro', 'vitd', 2, '15:00', '34.5'],
];

export const recarregarSeed = async () => {
  const senhaFarmaceutico = obrigatoria('SEED_SENHA_FARMACEUTICO');
  const senhaPacientes = obrigatoria('SEED_SENHA_PACIENTES');
  const codigoCadastro = obrigatoria('SEED_CODIGO_CADASTRO', 4).toUpperCase();

  const hoje = hojeEmBrasilia();
  const amanha = somarDias(hoje, 1);
  const proximoDiaUtil = diaDaSemana(amanha) === 0 ? somarDias(hoje, 2) : amanha;
  const [hashFarmaceutico, hashPacientes] = await Promise.all([
    gerarHashSenha(senhaFarmaceutico),
    gerarHashSenha(senhaPacientes),
  ]);

  await prisma.$transaction(async (tx) => {
    // Ordem das chaves estrangeiras: filhos primeiro.
    await tx.atendimento.deleteMany();
    await tx.agendamento.deleteMany();
    await tx.paciente.deleteMany();
    await tx.sessao.deleteMany();
    await tx.usuario.deleteMany();
    await tx.exame.deleteMany();
    await tx.loja.deleteMany();
    await tx.bandeira.deleteMany();

    const bandeira = await tx.bandeira.create({
      data: { nome: 'Farmácia Super Popular', logoArquivo: 'super-popular.png' },
    });
    const loja = await tx.loja.create({
      data: {
        bandeiraId: bandeira.id,
        nome: 'Unidade Demonstração',
        endereco: 'Rua Exemplo, 100',
        cidade: 'Cidade Exemplo',
        uf: 'SP',
        codigoCadastro,
      },
    });

    const tsh = await tx.exame.create({
      data: {
        nome: 'TSH',
        categoria: 'Tireoide',
        descricao: 'Mede o hormônio que mostra como a tireoide está funcionando.',
        unidade: 'mUI/L',
        casasDecimais: 2,
        faixaMin: '0.01',
        faixaMax: '100',
        precoPadrao: '40.00',
        referenciaMin: '0.40',
        referenciaMax: '4.50',
        referenciaNota: 'Adultos',
        seloPreparo: 'Sem jejum',
        orientacao: 'Não é necessário jejum. Informe ao farmacêutico os medicamentos que você usa.',
        ativo: true,
      },
    });
    const glicemia = await tx.exame.create({
      data: {
        nome: 'Glicemia capilar',
        categoria: 'Diabetes',
        descricao: 'Mede a quantidade de açúcar no sangue.',
        unidade: 'mg/dL',
        casasDecimais: 0,
        faixaMin: '20',
        faixaMax: '600',
        precoPadrao: '10.00',
        referenciaMin: '70',
        referenciaMax: '99',
        referenciaNota: 'Adultos, em jejum',
        seloPreparo: 'Jejum de 8 horas',
        orientacao: 'Faça jejum de 8 horas antes do exame. Água é permitida.',
        ativo: true,
      },
    });
    const vitaminaD = await tx.exame.create({
      data: {
        nome: 'Vitamina D',
        categoria: 'Vitaminas',
        descricao: 'Mede a vitamina D (25-OH) no sangue.',
        unidade: 'ng/mL',
        casasDecimais: 1,
        faixaMin: '3',
        faixaMax: '150',
        precoPadrao: '60.00',
        referenciaMin: '30',
        referenciaMax: '100',
        referenciaNota: 'Grupos de risco',
        seloPreparo: 'Sem jejum',
        orientacao:
          'Não é necessário jejum. Informe ao farmacêutico se você toma suplemento de vitamina D.',
        ativo: true,
      },
    });
    // Valores de referência fictícios desta versão de teste (spec 002) — validar com farmacêutico.
    const exames = {
      tsh: { id: tsh.id, preco: '40.00' },
      glic: { id: glicemia.id, preco: '10.00' },
      vitd: { id: vitaminaD.id, preco: '60.00' },
    };

    const farmaceutico = await tx.usuario.create({
      data: {
        papel: 'farmaceutico',
        nome: 'Farmacêutico Demo',
        email: 'farmaceutico@demo.com',
        senhaHash: hashFarmaceutico,
      },
    });

    const ids = new Map<string, string>();
    for (const p of PACIENTES) {
      const usuario = p.temConta
        ? await tx.usuario.create({
            data: { papel: 'paciente', nome: p.nome, cpf: p.cpf, senhaHash: hashPacientes },
          })
        : null;
      const paciente = await tx.paciente.create({
        data: {
          lojaId: loja.id,
          usuarioId: usuario?.id ?? null,
          nome: p.nome,
          cpf: p.cpf,
          nascimento: paraColunaData(p.nascimento),
          celular: p.celular,
          cronico: p.cronico,
        },
      });
      ids.set(p.chave, paciente.id);
    }
    const id = (chave: string) => {
      const valor = ids.get(chave);
      if (!valor) throw new Error(`paciente ${chave} não criado`);
      return valor;
    };

    for (const [chave, exame, diasAtras, hora, resultado] of REALIZADOS) {
      const data = somarDias(hoje, -diasAtras);
      const agendamento = await tx.agendamento.create({
        data: {
          lojaId: loja.id,
          pacienteId: id(chave),
          exameId: exames[exame].id,
          data: paraColunaData(data),
          hora,
          status: 'realizado',
        },
      });
      await tx.atendimento.create({
        data: {
          lojaId: loja.id,
          pacienteId: id(chave),
          exameId: exames[exame].id,
          agendamentoId: agendamento.id,
          farmaceuticoId: farmaceutico.id,
          valorResultado: resultado,
          realizadoEm: instanteDe(data, hora),
          valorCobrado: exames[exame].preco,
        },
      });
    }

    const outros: [string, string, string, 'nao_compareceu' | 'cancelado' | 'agendado'][] = [
      ['pedro', somarDias(hoje, -12), '10:00', 'nao_compareceu'],
      ['lucia', somarDias(hoje, -40), '14:00', 'nao_compareceu'],
      ['ana', somarDias(hoje, -8), '15:30', 'cancelado'],
      ['ana', hoje, '10:00', 'agendado'],
      ['pedro', hoje, '11:30', 'agendado'],
      ['jose', hoje, '14:00', 'agendado'],
      ['lucia', hoje, '16:00', 'agendado'],
      ['maria', proximoDiaUtil, '08:30', 'agendado'],
      ['pedro', proximoDiaUtil, '13:00', 'agendado'],
      ['jose', proximoDiaUtil, '15:30', 'agendado'],
    ];
    for (const [chave, data, hora, status] of outros) {
      await tx.agendamento.create({
        data: {
          lojaId: loja.id,
          pacienteId: id(chave),
          exameId: tsh.id,
          data: paraColunaData(data),
          hora,
          status,
        },
      });
    }
  });

  return { hoje, proximoDiaUtil };
};

// Executado como script (npm run seed).
if (import.meta.url === `file://${process.argv[1]}`) {
  recarregarSeed()
    .then(({ hoje }) => {
      logger.info({ hoje }, 'Dados de demonstração recriados.');
    })
    .catch((erro: unknown) => {
      logger.error({ err: erro }, 'Falha ao recriar os dados de demonstração.');
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
