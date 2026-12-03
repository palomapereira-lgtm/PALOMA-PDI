// Cópia fiel de backend/src/modules/agendamentos/horarios.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
import { diaDaSemana, somarDias } from './tempo';

/** Grade da loja: 08:00 a 17:30, de 30 em 30 minutos (20 horários) — spec FR-007. */
export const GRADE_HORARIOS: readonly string[] = Array.from({ length: 20 }, (_, i) => {
  const minutos = 8 * 60 + i * 30;
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${minutos % 60 === 0 ? '00' : '30'}`;
});

/** Paciente agenda de hoje até 14 dias à frente. */
export const JANELA_DIAS = 14;

export type Relogio = { hoje: string; hora: string };

/** Dias que o paciente pode escolher: hoje…hoje+14, sem domingos. */
export const diasDaJanela = (hoje: string): string[] =>
  Array.from({ length: JANELA_DIAS + 1 }, (_, i) => somarDias(hoje, i)).filter(
    (dia) => diaDaSemana(dia) !== 0,
  );

/** O horário cabe nas regras do paciente? (não diz se está ocupado). */
export const horarioPermitido = (data: string, hora: string, relogio: Relogio): boolean => {
  if (!diasDaJanela(relogio.hoje).includes(data)) return false;
  if (!GRADE_HORARIOS.includes(hora)) return false;
  if (data === relogio.hoje && hora <= relogio.hora) return false;
  return true;
};

/** Horários livres de um dia: grade − ocupados − passados. Fora da janela: nenhum. */
export const horariosLivres = (
  data: string,
  ocupados: ReadonlySet<string>,
  relogio: Relogio,
): string[] =>
  GRADE_HORARIOS.filter((hora) => horarioPermitido(data, hora, relogio) && !ocupados.has(hora));
