import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, botaoPrimario, campo, rotulo } from "@/components/AuthShell";
import { APP_TITLE } from "@/config/loja";
import { cpfValido, emailDoCpf, mascaraCelular, mascaraCpf, soDigitos } from "@/lib/formato";
import { criarContaPaciente } from "@/lib/conta.functions";

export const Route = createFileRoute("/criar-conta")({
  head: () => ({ meta: [
    { title: `Criar conta · ${APP_TITLE}` }, { name: "description", content: "Crie sua conta para agendar exames na farmácia." },
    { property: "og:title", content: `Criar conta · ${APP_TITLE}` }, { property: "og:description", content: "Crie sua conta para agendar exames na farmácia." },
  ] }),
  component: CriarConta,
});

function CriarConta() {
  const navigate = useNavigate();
  const criar = useServerFn(criarContaPaciente);
  const [f, setF] = useState({ nome: "", cpf: "", nascimento: "", celular: "", senha: "", codigo: "" });
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  async function enviar(e: FormEvent) {
    e.preventDefault(); setErro("");
    if (f.nome.trim().length < 3) return setErro("Informe seu nome completo.");
    if (!cpfValido(f.cpf)) return setErro("CPF inválido.");
    if (soDigitos(f.celular).length !== 11) return setErro("Celular inválido.");
    if (f.senha.length < 6) return setErro("A senha precisa ter pelo menos 6 caracteres.");
    if (!f.codigo.trim()) return setErro("Informe o código de cadastro da farmácia.");
    setCarregando(true);
    try {
      const r = await criar({ data: f });
      if (!r.ok) return setErro(r.erro);
      const { error } = await supabase.auth.signInWithPassword({ email: emailDoCpf(f.cpf), password: f.senha });
      if (error) return setErro("Conta criada. Entre com seu CPF e senha.");
      navigate({ to: "/inicio" });
    } catch { setErro("Não foi possível criar a conta. Tente novamente."); }
    finally { setCarregando(false); }
  }
  return (
    <AuthShell>
      <form onSubmit={enviar} className="flex w-full flex-col gap-4 rounded-2xl bg-card p-6 shadow-card">
        <h2 className="text-h3 text-foreground">Criar minha conta</h2>
        <label className={rotulo}>Nome completo<input className={campo} value={f.nome} onChange={(e) => set("nome", e.target.value)} required /></label>
        <label className={rotulo}>CPF<input className={campo} inputMode="numeric" placeholder="000.000.000-00" value={f.cpf} onChange={(e) => set("cpf", mascaraCpf(e.target.value))} required /></label>
        <label className={rotulo}>Data de nascimento<input className={campo} type="date" value={f.nascimento} onChange={(e) => set("nascimento", e.target.value)} required /></label>
        <label className={rotulo}>Celular<input className={campo} inputMode="numeric" placeholder="(00) 00000-0000" value={f.celular} onChange={(e) => set("celular", mascaraCelular(e.target.value))} required /></label>
        <label className={rotulo}>Senha (mín. 6 caracteres)<input className={campo} type="password" value={f.senha} onChange={(e) => set("senha", e.target.value)} required minLength={6} /></label>
        <label className={rotulo}>Código de cadastro da farmácia<input className={campo} autoCapitalize="characters" value={f.codigo} onChange={(e) => set("codigo", e.target.value)} required /></label>
        {erro && <p role="alert" className="text-body-sm text-destructive">{erro}</p>}
        <button className={botaoPrimario} disabled={carregando}>Criar conta</button>
      </form>
      <p className="text-body-sm text-muted-foreground">Já tem conta? <Link to="/" className="inline-flex min-h-11 items-center font-medium text-brand">Entrar</Link></p>
    </AuthShell>
  );
}
