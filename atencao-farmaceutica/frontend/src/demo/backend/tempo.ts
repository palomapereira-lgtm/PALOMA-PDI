// Cópia fiel de backend/src/shared/tempo.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
/**
 * Datas e horas no horário de Brasília (America/Sao_Paulo), sem biblioteca extra.
 * Datas de agenda são texto `AAAA-MM-DD`; horas são `HH:mm` (research.md R9).
 * O Brasil não tem horário de verão desde 2019: o deslocamento é fixo em -03:00,
 * igual ao protótipo do Lovable.
 */
export const FUSO = 'America/Sao_Paulo';
export const DESLOCAMENTO = '-03:00';

const partes = (instante: Date) => {
  const formato = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const p = Object.fromEntries(formato.formatToParts(instante).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
};

/** Dia de hoje em Brasília, `AAAA-MM-DD`. */
export const hojeEmBrasilia = (agora: Date = new Date()): string => partes(agora).data;

/** Hora atual em Brasília, `HH:mm`. */
export const horaEmBrasilia = (agora: Date = new Date()): string => partes(agora).hora;

/** Dia da semana de uma data `AAAA-MM-DD` (0 = domingo … 6 = sábado). */
export const diaDaSemana = (data: string): number => new Date(`${data}T12:00:00Z`).getUTCDay();

/** Soma (ou subtrai) dias corridos a uma data `AAAA-MM-DD`. */
export const somarDias = (data: string, dias: number): string => {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};

/** Instante em que começa o dia `AAAA-MM-DD` em Brasília. */
export const inicioDoDia = (data: string): Date => new Date(`${data}T00:00:00${DESLOCAMENTO}`);

/** Instante de uma data + hora de Brasília. */
export const instanteDe = (data: string, hora: string): Date =>
  new Date(`${data}T${hora}:00${DESLOCAMENTO}`);

/** Data `AAAA-MM-DD` para gravar numa coluna `date` (meia-noite UTC). */
export const paraColunaData = (data: string): Date => new Date(`${data}T00:00:00Z`);

/** Coluna `date` lida do banco → `AAAA-MM-DD`. */
export const daColunaData = (valor: Date): string => valor.toISOString().slice(0, 10);

/** Data `AAAA-MM-DD` válida no calendário. */
export const dataValida = (data: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  return new Date(`${data}T12:00:00Z`).toISOString().slice(0, 10) === data;
};
