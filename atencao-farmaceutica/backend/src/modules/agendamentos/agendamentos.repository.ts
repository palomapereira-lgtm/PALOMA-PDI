import { prisma } from '../../shared/database/prisma.js';
import { paraColunaData } from '../../shared/tempo.js';

/** Status que ocupam o horário (igual ao índice único parcial — research.md R7). */
export const STATUS_OCUPAM = ['agendado', 'realizado'] as const;

export const agendamentosRepository = {
  /** Horários ocupados de um dia, sem revelar quem agendou (FR-009). */
  async horasOcupadas(lojaId: string, data: string): Promise<Set<string>> {
    const linhas = await prisma.agendamento.findMany({
      where: {
        lojaId,
        data: paraColunaData(data),
        status: { in: [...STATUS_OCUPAM] },
        deletedAt: null,
      },
      select: { hora: true },
    });
    return new Set(linhas.map((l) => l.hora));
  },

  async ocupadosPorDia(lojaId: string, de: string, ate: string) {
    const linhas = await prisma.agendamento.findMany({
      where: {
        lojaId,
        data: { gte: paraColunaData(de), lte: paraColunaData(ate) },
        status: { in: [...STATUS_OCUPAM] },
        deletedAt: null,
      },
      select: { data: true, hora: true },
    });
    const mapa = new Map<string, Set<string>>();
    for (const l of linhas) {
      const dia = l.data.toISOString().slice(0, 10);
      if (!mapa.has(dia)) mapa.set(dia, new Set());
      mapa.get(dia)?.add(l.hora);
    }
    return mapa;
  },

  criar(dados: {
    lojaId: string;
    pacienteId: string;
    exameId: string;
    data: string;
    hora: string;
  }) {
    return prisma.agendamento.create({
      data: { ...dados, data: paraColunaData(dados.data) },
      include: { exame: true },
    });
  },

  futurosDoPaciente(pacienteId: string, hoje: string) {
    return prisma.agendamento.findMany({
      where: {
        pacienteId,
        status: 'agendado',
        data: { gte: paraColunaData(hoje) },
        deletedAt: null,
      },
      include: { exame: true },
      orderBy: [{ data: 'asc' }, { hora: 'asc' }],
    });
  },
};
