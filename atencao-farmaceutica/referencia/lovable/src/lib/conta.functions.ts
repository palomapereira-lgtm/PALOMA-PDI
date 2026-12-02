import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { cpfValido, emailDoCpf, soDigitos } from "./formato";

const entrada = z.object({
  nome: z.string().trim().min(3).max(120),
  cpf: z.string(),
  nascimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  celular: z.string(),
  senha: z.string().min(6).max(72),
  codigo: z.string().max(60),
});

type Resultado = { ok: true } | { ok: false; erro: string };

export const criarContaPaciente = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof entrada>) => entrada.parse(d))
  .handler(async ({ data }): Promise<Resultado> => {
    const cpf = soDigitos(data.cpf);
    const celular = soDigitos(data.celular);
    if (!cpfValido(cpf)) return { ok: false, erro: "CPF inválido." };
    if (celular.length !== 11) return { ok: false, erro: "Celular inválido." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: lojaCodigo } = await supabaseAdmin.from("loja").select("id, codigo_convite").limit(1).single();
    const codigo = data.codigo.trim().toUpperCase();
    if (!lojaCodigo?.codigo_convite || codigo !== lojaCodigo.codigo_convite.trim().toUpperCase()) {
      return { ok: false, erro: "Código de cadastro inválido. Peça o código na farmácia." };
    }
    const { data: existente, error: e1 } = await supabaseAdmin
      .from("paciente").select("id, nascimento, user_id, celular").eq("cpf", cpf).maybeSingle();
    if (e1) { console.error(e1); return { ok: false, erro: "Não foi possível criar a conta. Tente novamente." }; }

    if (existente?.user_id) return { ok: false, erro: "Este CPF já tem conta. Entre com sua senha." };
    if (existente && existente.nascimento !== data.nascimento) {
      return { ok: false, erro: "A data de nascimento não confere com o cadastro da farmácia." };
    }

    const { data: criado, error: e2 } = await supabaseAdmin.auth.admin.createUser({
      email: emailDoCpf(cpf), password: data.senha, email_confirm: true, user_metadata: { nome: data.nome },
    });
    if (e2 || !criado.user) {
      const code = (e2 as { code?: string } | null)?.code;
      if (code === "weak_password") return { ok: false, erro: "Essa senha é muito comum. Escolha outra." };
      if (code === "email_exists") return { ok: false, erro: "Este CPF já tem conta. Entre com sua senha." };
      console.error(e2);
      return { ok: false, erro: "Não foi possível criar a conta. Tente novamente." };
    }
    const userId = criado.user.id;

    let erroVinculo;
    if (existente) {
      ({ error: erroVinculo } = await supabaseAdmin.from("paciente")
        .update({ user_id: userId, celular: existente.celular ?? celular }).eq("id", existente.id));
    } else {
      ({ error: erroVinculo } = await supabaseAdmin.from("paciente").insert({
        loja_id: lojaCodigo.id, nome: data.nome, cpf, nascimento: data.nascimento, celular, user_id: userId,
      }));
    }
    if (!erroVinculo) ({ error: erroVinculo } = await supabaseAdmin.from("user_roles").insert({ user_id: userId, role: "paciente" }));
    if (erroVinculo) {
      console.error(erroVinculo);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return { ok: false, erro: "Não foi possível criar a conta. Tente novamente." };
    }
    return { ok: true };
  });
