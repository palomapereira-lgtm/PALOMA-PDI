import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, botaoPrimario, campo, rotulo } from "@/components/AuthShell";
import { APP_TITLE } from "@/config/loja";
import { emailDoCpf, mascaraCpf } from "@/lib/formato";

const DESC = "Agende seus exames na farmácia e acompanhe seus resultados.";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: `Entrar · ${APP_TITLE}` }, { name: "description", content: DESC },
    { property: "og:title", content: `Entrar · ${APP_TITLE}` }, { property: "og:description", content: DESC },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Entrar,
});

function Entrar() {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  async function enviar(e: FormEvent) {
    e.preventDefault(); setErro(""); setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({ email: emailDoCpf(cpf), password: senha });
    setCarregando(false);
    if (error) return setErro("CPF ou senha inválidos");
    navigate({ to: "/inicio" });
  }
  return (
    <AuthShell>
      <form onSubmit={enviar} className="flex w-full flex-col gap-4 rounded-2xl bg-card p-6 shadow-card">
        <h2 className="text-h3 text-foreground">Entrar na sua conta</h2>
        <label className={rotulo}>CPF<input className={campo} inputMode="numeric" placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} required /></label>
        <label className={rotulo}>Senha<input className={campo} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
        {erro && <p role="alert" className="text-body-sm text-destructive">{erro}</p>}
        <button className={botaoPrimario} disabled={carregando}>Entrar</button>
      </form>
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-body-sm text-muted-foreground">Primeiro acesso? <Link to="/criar-conta" className="inline-flex min-h-11 items-center font-medium text-brand">Criar minha conta</Link></p>
        <p className="text-label text-muted-foreground">Esqueceu a senha? Procure a farmácia.</p>
      </div>
    </AuthShell>
  );
}
