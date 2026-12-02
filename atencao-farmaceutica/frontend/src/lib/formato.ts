/**
 * Formatação e validação usadas pela tela (porte de referencia/lovable/src/lib/formato.ts).
 * Funções puras: sem JSX, sem chamada de API. Fuso fixo: America/Sao_Paulo.
 */

export const FUSO_BRASILIA = "America/Sao_Paulo";

const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
const DIAS_LONGOS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"] as const;


export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** "12345678909" → "123.456.789-09" (aplica aos poucos enquanto a pessoa digita). */
export function mascaraCpf(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

/** CPF da Declaração: mostra só os dígitos 4 a 9 → "***.456.789-**". */
export function cpfOculto(valor: string): string {
  const d = somenteDigitos(valor);
  if (d.length !== 11) return "***.***.***-**";
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

/** Celular: "(00) 00000-0000" com 11 dígitos, "(00) 0000-0000" com 10. */
export function mascaraCelular(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** CPF com 11 dígitos, não repetido e com os dois dígitos verificadores corretos. */
export function cpfValido(valor: string): boolean {
  const d = somenteDigitos(valor);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const numeros = d.split("").map(Number);
  for (const posicao of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < posicao; i++) soma += (numeros[i] ?? 0) * (posicao + 1 - i);
    if (((soma * 10) % 11) % 10 !== numeros[posicao]) return false;
  }
  return true;
}

type PartesBrasilia = { data: string; hora: string; minutos: number };

/** Data ("AAAA-MM-DD"), hora ("HH:mm") e minutos desde 00:00 no horário de Brasília. */
export function partesEmBrasilia(instante: Date = new Date()): PartesBrasilia {
  const partes: Record<string, string> = {};
  const formato = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO_BRASILIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  for (const parte of formato.formatToParts(instante)) partes[parte.type] = parte.value;
  const hora = `${partes["hour"]}:${partes["minute"]}`;
  return {
    data: `${partes["year"]}-${partes["month"]}-${partes["day"]}`,
    hora,
    minutos: Number(partes["hour"]) * 60 + Number(partes["minute"]),
  };
}

/** Data de hoje em Brasília, "AAAA-MM-DD". */
export function hojeEmBrasilia(instante: Date = new Date()): string {
  return partesEmBrasilia(instante).data;
}

function ehInstante(valor: string): boolean {
  return valor.length > 10 && valor.includes("T");
}

/** "AAAA-MM-DD" → "dd/mm/aaaa". Instante ISO → data em Brasília "dd/mm/aaaa". */
export function formatarData(valor: string): string {
  const data = ehInstante(valor) ? partesEmBrasilia(new Date(valor)).data : valor.slice(0, 10);
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** "08:30:00" ou "08:30" → "08:30". Instante ISO → hora em Brasília "HH:mm". */
export function formatarHora(valor: string): string {
  if (ehInstante(valor)) return partesEmBrasilia(new Date(valor)).hora;
  return valor.slice(0, 5);
}

/** Instante ISO → "dd/mm/aaaa às HH:mm" (Brasília). O separador pode mudar (ex.: " "). */
export function formatarDataHora(instante: string, separador = " às "): string {
  return `${formatarData(instante)}${separador}${formatarHora(instante)}`;
}

function paraNumero(valor: string | number): number {
  return typeof valor === "number" ? valor : Number(valor);
}

/** "40.00" ou 40 → "R$ 40,00". */
export function formatarMoeda(valor: string | number): string {
  return paraNumero(valor)
    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    .replace(/ /g, " ");
}

/** "2.9" com 2 casas → "2,90". */
export function formatarValor(valor: string | number, casas: number): string {
  return paraNumero(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function partesData(data: string): [number, number, number] {
  const [ano, mes, dia] = data.slice(0, 10).split("-").map(Number);
  return [ano ?? 0, mes ?? 1, dia ?? 1];
}

/** Idade em anos completos na data `hoje` ("AAAA-MM-DD", padrão: hoje em Brasília). */
export function idade(nascimento: string, hoje: string = hojeEmBrasilia()): number {
  const [anoN, mesN, diaN] = partesData(nascimento);
  const [anoH, mesH, diaH] = partesData(hoje);
  let anos = anoH - anoN;
  if (mesH < mesN || (mesH === mesN && diaH < diaN)) anos -= 1;
  return anos;
}

/** "AAAA-MM-DD" + n dias → "AAAA-MM-DD". */
export function somarDias(data: string, dias: number): string {
  const [ano, mes, dia] = partesData(data);
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado. */
export function diaDaSemana(data: string): number {
  const [ano, mes, dia] = partesData(data);
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}

/** "2026-12-02" → "Qua". */
export function diaSemanaCurto(data: string): string {
  return DIAS_CURTOS[diaDaSemana(data)] ?? "";
}

/** "2026-12-02" → "Quarta-feira". */
export function diaSemanaLongo(data: string): string {
  return DIAS_LONGOS[diaDaSemana(data)] ?? "";
}

/** "2026-12-02" → "dez". */
export function mesCurto(data: string): string {
  const [, mes] = partesData(data);
  return MESES_CURTOS[mes - 1] ?? "";
}

/** Horários de atendimento: 08:00 a 17:30, de 30 em 30 minutos (20 horários). */
export const HORARIOS: readonly string[] = Array.from({ length: 20 }, (_, i) => {
  const minutos = 8 * 60 + i * 30;
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
});
