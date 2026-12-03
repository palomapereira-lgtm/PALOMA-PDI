import { CalendarDays, ClipboardCheck, MapPin, type LucideIcon } from "lucide-react";

/** "Como funciona": os 3 passos do paciente, com ícone pequeno (nível "apoio" do guia de UX/UI). */
export const PASSOS: ReadonlyArray<{ texto: string; Icone: LucideIcon }> = [
  { texto: "Escolha exame e horário", Icone: CalendarDays },
  { texto: "Faça o exame na farmácia", Icone: MapPin },
  { texto: "Veja seus resultados aqui", Icone: ClipboardCheck },
];

export const SUBTITULO_INICIO = "Que bom te ver por aqui.";
export const SEM_AGENDAMENTOS = "Você ainda não tem exames agendados.";
export const CONVITE_PRIMEIRO = "Marque o primeiro: é rápido e você escolhe o melhor horário.";
export const TEMPO_AGENDAR = "Escolha o dia e o horário em menos de 1 minuto.";

/** ["TSH", "Glicemia capilar", "Vitamina D"] → "TSH, Glicemia capilar e Vitamina D." */
export function listaDeExames(nomes: readonly string[]): string {
  if (nomes.length === 0) return "";
  if (nomes.length === 1) return `${nomes[0]}.`;
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}.`;
}
