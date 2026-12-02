import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE } from "@/config/loja";
import { campo, rotulo } from "@/components/AuthShell";
import { cpfValido, mascaraCelular, mascaraCpf, soDigitos, agoraBrasil } from "@/lib/formato";
import { botaoPri, botaoSec, lojaId } from "@/lib/farmacia-dados";

export const Route = createFileRoute("/farmaceutico/_area/pacientes/novo")({
  head: () => ({ meta: [
    { title: `Novo paciente · ${APP_TITLE}` }, { name: "description", content: "Cadastro de paciente no balcão." },
    { property: "og:title", content: `Novo paciente · ${APP_TITLE}` }, { property: "og:description", content: "Cadastro de paciente no balcão." },
  ] }),
  component: Novo,
});

function Novo() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [f, setF] = useState({ nome: "", cpf: "", nascimento: "", celular: "", cronico: false });
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const hoje = agoraBrasil().data;

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro("");
    if (f.nome.trim().length < 3) return setErro("Informe o nome completo.");
    if (!cpfValido(f.cpf)) return setErro("CPF inválido.");
    if (!f.nascimento || f.nascimento > hoje) return setErro("Informe a data de nascimento.");
    if (f.celular && soDigitos(f.celular).length < 10) return setErro("Celular incompleto.");
    setSalvando(true);
    const { data, error } = await supabase.from("paciente").insert({
      loja_id: await lojaId(), nome: f.nome.trim(), cpf: soDigitos(f.cpf), nascimento: f.nascimento, celular: f.celular ? soDigitos(f.celular) : null, cronico: f.cronico,
    }).select("id").single();
    setSalvando(false);
    if (error) return setErro(error.code === "23505" ? "Já existe um paciente com este CPF." : "Não foi possível salvar.");
    qc.invalidateQueries({ queryKey: ["farm"] });
    toast.success("Paciente cadastrado.");
    navigate({ to: "/farmaceutico/pacientes/$id", params: { id: data.id } });
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Novo paciente</h1>
      <form onSubmit={salvar} className="card-surface flex flex-col gap-4 p-5">
        <label className={rotulo}>Nome completo<input className={campo} value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required /></label>
        <label className={rotulo}>CPF<input className={campo} inputMode="numeric" placeholder="000.000.000-00" value={f.cpf} onChange={(e) => setF({ ...f, cpf: mascaraCpf(e.target.value) })} required /></label>
        <label className={rotulo}>Data de nascimento<input type="date" max={hoje} className={campo} value={f.nascimento} onChange={(e) => setF({ ...f, nascimento: e.target.value })} required /></label>
        <label className={rotulo}>Celular (opcional)<input className={campo} inputMode="tel" placeholder="(00) 00000-0000" value={f.celular} onChange={(e) => setF({ ...f, celular: mascaraCelular(e.target.value) })} /></label>
        <label className="flex min-h-11 items-center gap-3 text-body text-foreground">
          <input type="checkbox" className="size-5 accent-primary" checked={f.cronico} onChange={(e) => setF({ ...f, cronico: e.target.checked })} />Paciente crônico
        </label>
        {erro && <p role="alert" className="rounded bg-warning-bg px-3 py-2 text-body-sm text-warning-fg">{erro}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => navigate({ to: "/farmaceutico/pacientes" })} className={botaoSec}>Voltar</button>
          <button disabled={salvando} className={botaoPri}>Cadastrar paciente</button>
        </div>
      </form>
    </div>
  );
}
