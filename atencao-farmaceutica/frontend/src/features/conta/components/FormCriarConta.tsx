import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { useFormCriarConta } from "../hooks/useFormCriarConta";

/** Cartão "Criar minha conta" com os seis campos e o link para entrar. */
export function FormCriarConta() {
  const { dados, alterar, erro, isEnviando, handleSubmit } = useFormCriarConta();

  return (
    <>
      <Card className="w-full rounded-2xl border-0 p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" aria-busy={isEnviando}>
          <h2 className="text-h3 font-bold text-foreground">Criar minha conta</h2>
          <TextField
            label="Nome completo"
            autoComplete="name"
            value={dados.nome}
            onChange={(evento) => alterar("nome", evento.target.value)}
            required
          />
          <TextField
            label="CPF"
            inputMode="numeric"
            autoComplete="username"
            placeholder="000.000.000-00"
            value={dados.cpf}
            onChange={(evento) => alterar("cpf", evento.target.value)}
            required
          />
          <TextField
            label="Data de nascimento"
            type="date"
            autoComplete="bday"
            value={dados.nascimento}
            onChange={(evento) => alterar("nascimento", evento.target.value)}
            required
          />
          <TextField
            label="Celular"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="(00) 00000-0000"
            value={dados.celular}
            onChange={(evento) => alterar("celular", evento.target.value)}
            required
          />
          <TextField
            label="Senha (mín. 6 caracteres)"
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={dados.senha}
            onChange={(evento) => alterar("senha", evento.target.value)}
            required
          />
          <TextField
            label="Código de cadastro da farmácia"
            autoCapitalize="characters"
            autoComplete="off"
            value={dados.codigo}
            onChange={(evento) => alterar("codigo", evento.target.value)}
            required
          />
          {erro && (
            <p role="alert" className="text-body-sm text-destructive">
              {erro}
            </p>
          )}
          <Button type="submit" size="lg" className="mt-1 w-full rounded-xl font-bold" disabled={isEnviando}>
            Criar conta
          </Button>
        </form>
      </Card>
      <p className="text-body-sm text-muted-foreground">
        Já tem conta? <TextLink to="/">Entrar</TextLink>
      </p>
    </>
  );
}
