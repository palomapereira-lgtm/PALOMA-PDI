import { AppError } from '../../shared/errors/app-error.js';
import { ConflictError } from '../../shared/errors/conflict-error.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { daColunaData, hojeEmBrasilia, horaEmBrasilia } from '../../shared/tempo.js';
import { examesService } from '../exames/exames.service.js';
import { agendamentosRepository } from './agendamentos.repository.js';
import { diasDaJanela, horarioPermitido, horariosLivres, type Relogio } from './horarios.js';

export const HORARIO_OCUPADO = 'Este horário acabou de ser reservado. Escolha outro.';

const relogioAgora = (): Relogio => {
  const agora = new Date();
  return { hoje: hojeEmBrasilia(agora), hora: horaEmBrasilia(agora) };
};

const ehViolacaoDeUnico = (erro: unknown) =>
  erro instanceof Error && 'code' in erro && erro.code === 'P2002';

type AgendamentoComExame = Awaited<ReturnType<typeof agendamentosRepository.criar>>;

export const agendamentoParaResposta = (a: AgendamentoComExame) => ({
  id: a.id,
  data: daColunaData(a.data),
  hora: a.hora,
  status: a.status,
  exame: { id: a.exame.id, nome: a.exame.nome, orientacao: a.exame.orientacao },
});

export const makeAgendamentosService = (relogio: () => Relogio = relogioAgora) => ({
  async diasDisponiveis() {
    const loja = await lojaAtual();
    const { hoje } = relogio();
    const dias = diasDaJanela(hoje);
    const ocupados = await agendamentosRepository.ocupadosPorDia(
      loja.id,
      dias[0] ?? hoje,
      dias.at(-1) ?? hoje,
    );
    return dias.map((data) => ({
      data,
      temHorarioLivre: horariosLivres(data, ocupados.get(data) ?? new Set(), relogio()).length > 0,
    }));
  },

  async horariosLivres(data: string) {
    const loja = await lojaAtual();
    const ocupados = await agendamentosRepository.horasOcupadas(loja.id, data);
    return horariosLivres(data, ocupados, relogio());
  },

  async agendar(pacienteId: string, dados: { exameId: string; data: string; hora: string }) {
    const exame = await examesService.buscarAtivo(dados.exameId);
    if (!exame) throw new AppError('Exame indisponível.', 422, 'EXAME_INDISPONIVEL');
    if (!horarioPermitido(dados.data, dados.hora, relogio())) {
      throw new AppError('Horário indisponível.', 422, 'HORARIO_INDISPONIVEL');
    }

    const loja = await lojaAtual();
    try {
      const criado = await agendamentosRepository.criar({ lojaId: loja.id, pacienteId, ...dados });
      return agendamentoParaResposta(criado);
    } catch (erro) {
      // O banco garante um agendamento por horário (índice único parcial — FR-008).
      if (ehViolacaoDeUnico(erro)) throw new ConflictError(HORARIO_OCUPADO, 'HORARIO_OCUPADO');
      throw erro;
    }
  },

  async futurosDoPaciente(pacienteId: string) {
    const lista = await agendamentosRepository.futurosDoPaciente(pacienteId, relogio().hoje);
    return lista.map(agendamentoParaResposta);
  },
});

export const agendamentosService = makeAgendamentosService();
