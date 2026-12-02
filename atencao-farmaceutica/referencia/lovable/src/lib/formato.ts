export const soDigitos = (v: string) => v.replace(/\D/g, "");

export function mascaraCpf(v: string) {
  const d = soDigitos(v).slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

export function mascaraCelular(v: string) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function cpfValido(v: string) {
  const d = soDigitos(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const nums = d.split("").map(Number);
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += (nums[i] ?? 0) * (n + 1 - i);
    if (((s * 10) % 11) % 10 !== nums[n]) return false;
  }
  return true;
}

/** E-mail técnico (nunca exibido) usado para a conta do paciente. */
export const emailDoCpf = (cpf: string) => `${soDigitos(cpf)}@paciente.radarsaude.app`;

/** "AAAA-MM-DD" -> "dd/mm/aaaa" */
export function formatarData(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}
export const formatarHora = (hhmmss: string) => hhmmss.slice(0, 5);

export const formatarReais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/ /g, " ");

export const formatarNumero = (v: number, casas: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

const FUSO = "America/Sao_Paulo";

/** Data de hoje e minutos desde 00:00 no horário de Brasília. */
export function agoraBrasil(base = new Date()) {
  const p: Record<string, string> = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(base)
      .map((x) => [x.type, x.value]),
  );
  return { data: `${p["year"]}-${p["month"]}-${p["day"]}`, minutos: Number(p["hour"]) * 60 + Number(p["minute"]) };
}

export function somarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(a ?? 0, (m ?? 1) - 1, (d ?? 1) + dias));
  return dt.toISOString().slice(0, 10);
}
export const diaDaSemana = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const nomeDiaCurto = (iso: string) => DIAS[diaDaSemana(iso)];

/** Horários do dia: 08:00 a 17:30, de 30 em 30 minutos. */
export const HORARIOS = Array.from({ length: 20 }, (_, i) => {
  const min = 8 * 60 + i * 30;
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
});

/** Próximos 14 dias (a partir de hoje), de segunda a sábado. */
export function diasAgendaveis(hoje: string) {
  return Array.from({ length: 15 }, (_, i) => somarDias(hoje, i)).filter((d) => diaDaSemana(d) !== 0);
}

/** Horários livres e futuros de um dia. `ocupados` no formato "AAAA-MM-DD HH:mm". */
export function horariosLivres(dia: string, ocupados: Set<string>, agora = agoraBrasil()) {
  return HORARIOS.filter((h) => {
    if (ocupados.has(`${dia} ${h}`)) return false;
    if (dia < agora.data) return false;
    if (dia === agora.data) {
      const [hh, mm] = h.split(":").map(Number);
      return (hh ?? 0) * 60 + (mm ?? 0) > agora.minutos;
    }
    return true;
  });
}
