import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Papel = Database["public"]["Enums"]["app_role"];

/** Usuário logado que tem o papel pedido, ou null. */
export async function usuarioComPapel(papel: Papel) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id).eq("role", papel).maybeSingle();
  return r ? data.user : null;
}
