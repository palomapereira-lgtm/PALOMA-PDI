import { supabase } from "@/integrations/supabase/client";
import { agoraBrasil } from "@/lib/formato";

export async function lojaId() {
  const { data, error } = await supabase.from("loja").select("id").limit(1).maybeSingle();
  if (error) throw error;
  return data?.id ?? "";
}

export const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function idade(nasc: string, hoje = agoraBrasil().data) {
  const [a, m, d] = nasc.split("-").map(Number);
  const [ha, hm, hd] = hoje.split("-").map(Number);
  let i = (ha ?? 0) - (a ?? 0);
  if ((hm ?? 0) < (m ?? 0) || (hm === m && (hd ?? 0) < (d ?? 0))) i--;
  return i;
}

/** timestamp -> "AAAA-MM-DDTHH:mm" no horário de Brasília */
export function paraLocal(ts: string | Date) {
  const b = agoraBrasil(new Date(ts));
  const h = Math.floor(b.minutos / 60), m = b.minutos % 60;
  return `${b.data}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
export const deLocal = (v: string) => new Date(`${v}:00-03:00`).toISOString();

export const botao = "inline-flex min-h-11 items-center justify-center gap-2 rounded px-4 text-body-sm font-medium transition-colors disabled:opacity-60";
export const botaoPri = `${botao} bg-primary text-primary-foreground hover:bg-brand disabled:bg-primary-disabled`;
export const botaoSec = `${botao} bg-secondary text-secondary-foreground hover:bg-highlight`;
export const botaoPerigo = `${botao} border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground`;
