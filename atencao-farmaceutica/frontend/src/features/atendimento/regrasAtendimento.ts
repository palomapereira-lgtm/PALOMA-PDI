import { formatarValor, partesEmBrasilia } from "@/lib/formato";
import type { CamposAtendimento, ErrosAtendimento, Exame } from "./types";

/** Instante → "AAAA-MM-DDTHH:mm" no horário de Brasília (valor do campo datetime-local). */
export function paraCampoDataHora(instante: Date | string): string {
  const { data, hora } = partesEmBrasilia(new Date(instante));
  return `${data}T${hora}`;
}

/** "AAAA-MM-DDTHH:mm" digitado (Brasília) → ISO com fuso "-03:00". */
export function deCampoDataHora(valor: string): string {
  return `${valor}:00-03:00`;
}

/** "1.234,5" → 1234.5. Texto vazio ou inválido → NaN. */
export function lerNumero(texto: string): number {
  if (!texto.trim()) return Number.NaN;
  return Number(texto.replace(/\./g, "").replace(",", "."));
}

/** Deixa só dígitos e vírgula (campos de resultado e valor). */
export function somenteNumeroComVirgula(texto: string): string {
  return texto.replace(/[^\d,]/g, "");
}

/** 40 → "40,00" (valor cobrado no campo). */
export function valorParaCampo(valor: string | number): string {
  return Number(valor).toFixed(2).replace(".", ",");
}

/** "2.9" com 2 casas → "2,90" (resultado no campo, sem separador de milhar). */
export function resultadoParaCampo(valor: string | number, casas: number): string {
  return formatarValor(valor, casas).replace(/\./g, "");
}

/** "<n> casa(s) decimal(is) · entre <mín> e <máx>". */
export function dicaDoResultado(exame: Exame): string {
  const casas = exame.casasDecimais;
  return `${casas} casa(s) decimal(is) · entre ${formatarValor(exame.faixaMin, casas)} e ${formatarValor(exame.faixaMax, casas)}`;
}

/** Regras do formulário (LOVABLE.md §3.7). `agora` = "AAAA-MM-DDTHH:mm" em Brasília. */
export function validarAtendimento(
  campos: CamposAtendimento,
  exame: Exame | undefined,
  agora: string,
): ErrosAtendimento {
  const erros: ErrosAtendimento = {};
  if (!exame) {
    erros.exameId = "Escolha o exame.";
  } else {
    const resultado = lerNumero(campos.resultado);
    if (Number.isNaN(resultado)) {
      erros.resultado = "Informe o resultado.";
    } else if (resultado < Number(exame.faixaMin) || resultado > Number(exame.faixaMax)) {
      const casas = exame.casasDecimais;
      erros.resultado = `O resultado deve estar entre ${formatarValor(exame.faixaMin, casas)} e ${formatarValor(exame.faixaMax, casas)} ${exame.unidade}.`;
    }
  }
  if (!campos.quando || campos.quando > agora) erros.quando = "A data e hora não podem ser no futuro.";
  const valor = lerNumero(campos.valor);
  if (Number.isNaN(valor) || valor < 0) erros.valor = "Informe um valor igual ou maior que zero.";
  return erros;
}

/** Corpo do POST/PATCH: resultado arredondado nas casas do exame, valor com 2 casas. */
export function corpoDoAtendimento(campos: CamposAtendimento, exame: Exame) {
  return {
    exameId: exame.id,
    realizadoEm: deCampoDataHora(campos.quando),
    valorResultado: lerNumero(campos.resultado).toFixed(exame.casasDecimais),
    valorCobrado: lerNumero(campos.valor).toFixed(2),
    observacao: campos.observacao.trim() || null,
  };
}

/** Campos iniciais de um registro novo: exame e horário do agendamento (nunca depois de agora). */
export function camposIniciaisNovo(
  exames: Exame[],
  agendamento: { data: string; hora: string; exame: { id: string } } | null,
  agora: string,
): CamposAtendimento {
  const exameId = agendamento?.exame.id ?? exames.find((exame) => exame.ativo)?.id ?? "";
  const exame = exames.find((item) => item.id === exameId);
  const doAgendamento = agendamento ? `${agendamento.data}T${agendamento.hora.slice(0, 5)}` : agora;
  return {
    exameId,
    quando: doAgendamento > agora ? agora : doAgendamento,
    resultado: "",
    valor: valorParaCampo(exame?.precoPadrao ?? 0),
    observacao: "",
  };
}
