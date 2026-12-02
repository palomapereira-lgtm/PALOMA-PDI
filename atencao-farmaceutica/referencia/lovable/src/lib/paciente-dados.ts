import { supabase } from "@/integrations/supabase/client";

export async function examesAtivos() {
  const { data, error } = await supabase.from("exame").select("id, nome, categoria, descricao, selo_preparo, preco_padrao, orientacao").eq("ativo", true).order("nome");
  if (error) throw error;
  return data ?? [];
}

export async function meusResultados(limite?: number) {
  let q = supabase.from("atendimento").select("id, valor_resultado, realizado_em, exame:exame_id(nome, unidade, casas_decimais)").order("realizado_em", { ascending: false });
  if (limite) q = q.limit(limite);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}
