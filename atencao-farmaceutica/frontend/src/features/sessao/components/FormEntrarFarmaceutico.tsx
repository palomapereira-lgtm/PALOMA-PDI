import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { useFormEntrarFarmaceutico } from "../hooks/useFormEntrarFarmaceutico";

/** Cartão "Entrar como farmacêutico" com e-mail e senha. */
export function FormEntrarFarmaceutico() {
  const { email, setEmail, senha, setSenha, erro, isEnviando, handleSubmit } = useFormEntrarFarmaceutico();

  return (
    <>
      <Card className="w-full rounded-2xl border-0 p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h2 className="text-h3 text-foreground">Entrar como farmacêutico</h2>
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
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
          <Button type="submit" className="w-full" disabled={isEnviando} aria-busy={isEnviando}>
            Entrar
          </Button>
        </form>
      </Card>
      <TextLink to="/" variant="discreto">
        Sou paciente · Entrar
      </TextLink>
    </>
  );
}
