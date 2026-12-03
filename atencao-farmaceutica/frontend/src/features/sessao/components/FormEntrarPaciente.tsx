import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { useFormEntrarPaciente } from "../hooks/useFormEntrarPaciente";

/** Cartão "Entrar na sua conta" com CPF e senha, e os links de primeiro acesso. */
export function FormEntrarPaciente() {
  const { cpf, setCpf, senha, setSenha, erro, isEnviando, handleSubmit } = useFormEntrarPaciente();

  return (
    <>
      <Card className="w-full rounded-2xl border-0 p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" aria-busy={isEnviando}>
          <h2 className="text-h3 font-bold text-foreground">Entrar na sua conta</h2>
          <TextField
            label="CPF"
            inputMode="numeric"
            autoComplete="username"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(evento) => setCpf(evento.target.value)}
            required
          />
          <TextField
            label="Senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            required
          />
          {erro && (
            <p role="alert" className="text-body-sm text-destructive">
              {erro}
            </p>
          )}
          <Button type="submit" size="lg" className="mt-1 w-full rounded-xl font-bold" disabled={isEnviando}>
            Entrar
          </Button>
        </form>
      </Card>
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-body-sm text-muted-foreground">
          Primeiro acesso? <TextLink to="/criar-conta">Criar minha conta</TextLink>
        </p>
        <p className="text-label text-muted-foreground">Esqueceu a senha? Procure a farmácia.</p>
      </div>
    </>
  );
}
