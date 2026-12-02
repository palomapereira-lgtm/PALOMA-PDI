import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, botaoPrimario, campo, rotulo } from "@/components/AuthShell";
import { APP_TITLE } from "@/config/loja";
import { usuarioComPapel } from "@/lib/sessao";

export const Route = createFileRoute("/farmaceutico/login")({
  head: () => ({ meta: [
    { title: `Entrar · Área da farmácia · ${APP_TITLE}` }, { name: "description", content: "Acesso da farmácia ao Radar Saúde." },
    { property: "og:title", content: `Entrar · Área da farmácia · ${APP_TITLE}` }, { property: "og:description", content: "Acesso da farmácia ao Radar Saúde." },
  ] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  async function enviar(e: FormEvent) {
    e.preventDefault(); setErro(""); setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    if (!error && !(await usuarioComPapel("farmaceutico"))) await supabase.auth.signOut();
    else if (!error) { setCarregando(false); return navigate({ to: "/farmaceutico" }); }
    setCarregando(false);
    setErro("E-mail ou senha inválidos");
  }
  return (
    <AuthShell rodape={false} subtitulo="Área da farmácia">
      <form onSubmit={enviar} className="flex w-full flex-col gap-4 rounded-2xl bg-card p-6 shadow-card">
        <h2 className="text-h3 text-foreground">Entrar como farmacêutico</h2>
        <label className={rotulo}>E-mail<input className={campo} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className={rotulo}>Senha<input className={campo} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
        {erro && <p role="alert" className="text-body-sm text-destructive">{erro}</p>}
        <button className={botaoPrimario} disabled={carregando}>Entrar</button>
      </form>
      <Link to="/" className="inline-flex min-h-11 items-center text-label text-muted-foreground hover:text-brand">Sou paciente · Entrar</Link>
    </AuthShell>
  );
}
