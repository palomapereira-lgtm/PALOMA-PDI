// Recarrega os dados fictícios de demonstração (datas relativas a hoje).
// Uso: bun scripts/recarregar-seed.ts  (precisa de SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente)
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL!;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const SENHA = "[REMOVIDO]"; // pacientes
const SENHA_FARMACEUTICO = "[REMOVIDO]";
const usuarios = [
  { email: "farmaceutico@demo.com", nome: "Farmacêutico Demo", senha: SENHA_FARMACEUTICO },
  { email: "12345678909@paciente.radarsaude.app", nome: "Maria Aparecida Souza" },
  { email: "98765432100@paciente.radarsaude.app", nome: "Ana Beatriz Rocha" },
  { email: "52998224725@paciente.radarsaude.app", nome: "Pedro Henrique Alves" },
];

const { data: lista, error: e1 } = await admin.auth.admin.listUsers({ perPage: 1000 });
if (e1) throw e1;
for (const u of usuarios) {
  const existente = lista.users.find((x) => x.email === u.email);
  if (existente) {
    await admin.auth.admin.updateUserById(existente.id, { password: (u as { senha?: string }).senha ?? SENHA, email_confirm: true });
  } else {
    const { error } = await admin.auth.admin.createUser({ email: u.email, password: (u as { senha?: string }).senha ?? SENHA, email_confirm: true, user_metadata: { nome: u.nome } });
    if (error) throw error;
  }
}
// Remove contas criadas pelo app para os pacientes de balcão, para que voltem a "Sem conta".
for (const cpf of ["11144477735", "39053344705"]) {
  const u = lista.users.find((x) => x.email === `${cpf}@paciente.radarsaude.app`);
  if (u) await admin.auth.admin.deleteUser(u.id);
}
const { error } = await admin.rpc("recarregar_seed");
if (error) throw error;
console.log("Dados de demonstração recarregados.");
