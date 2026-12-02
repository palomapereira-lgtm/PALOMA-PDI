import { hojeEmBrasilia } from "@/lib/formato";

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Dia que a Agenda mostra: o `?data=AAAA-MM-DD` do endereço, se válido; senão, hoje (Brasília). */
export function diaDaAgenda(parametro: string | null): string {
  if (parametro && FORMATO_DATA.test(parametro) && !Number.isNaN(Date.parse(`${parametro}T12:00:00Z`))) {
    return parametro;
  }
  return hojeEmBrasilia();
}

/** Endereço da Agenda para um dia (hoje fica sem parâmetro). */
export function enderecoDaAgenda(dia: string): string {
  return dia === hojeEmBrasilia() ? "/farmaceutico" : `/farmaceutico?data=${dia}`;
}
