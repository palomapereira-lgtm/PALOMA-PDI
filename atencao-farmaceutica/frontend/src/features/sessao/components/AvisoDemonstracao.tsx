import { FlaskConical } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { DEMO } from "@/demo/credenciais";
import { api, mensagemDeErro } from "@/lib/api";
import { useSessao } from "../hooks/sessaoContexto";
import type { Papel } from "../types";

type AvisoDemonstracaoProps = {
  /** Botões de entrar com um clique. Sem eles, mostra só o aviso e o código de cadastro. */
  comAtalhos?: boolean;
};

/** Dentro de uma função (e não numa constante solta) para o build normal descartar tudo isto. */
function acessoDe(papel: Papel) {
  return papel === "paciente"
    ? { caminho: "/auth/paciente/entrar", corpo: { cpf: DEMO.cpfMaria, senha: DEMO.senha }, destino: "/inicio" }
    : {
        caminho: "/auth/farmaceutico/entrar",
        corpo: { email: DEMO.emailFarmaceutico, senha: DEMO.senha },
        destino: "/farmaceutico",
      };
}

/** Caixa da demonstração (só no `npm run build:demo`): aviso, entrar com um clique e o código de cadastro. */
export function AvisoDemonstracao({ comAtalhos = true }: AvisoDemonstracaoProps) {
  const navigate = useNavigate();
  const { recarregar } = useSessao();
  const [entrando, setEntrando] = useState<Papel | null>(null);
  const [erro, setErro] = useState("");

  async function entrarComo(papel: Papel) {
    const acesso = acessoDe(papel);
    setErro("");
    setEntrando(papel);
    try {
      await api.post(acesso.caminho, acesso.corpo);
      await recarregar();
      navigate(acesso.destino, { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEntrando(null);
    }
  }

  return (
    <aside
      aria-label="Demonstração"
      className="flex w-full flex-col gap-3 rounded-xl border border-dashed border-brand bg-secondary px-4 py-3"
    >
      <div className="flex items-start gap-2">
        <FlaskConical className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
        <p className="text-body-sm text-foreground">
          <strong className="font-medium">Demonstração</strong> — nada do que você digitar sai deste navegador. Dados
          fictícios.
        </p>
      </div>
      {comAtalhos && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            disabled={entrando !== null}
            aria-busy={entrando === "paciente"}
            onClick={() => void entrarComo("paciente")}
          >
            Entrar como paciente (Maria)
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            disabled={entrando !== null}
            aria-busy={entrando === "farmaceutico"}
            onClick={() => void entrarComo("farmaceutico")}
          >
            Entrar como farmacêutico
          </Button>
        </div>
      )}
      <p className="text-label text-muted-foreground">
        Para testar “Criar minha conta”, use o código da farmácia{" "}
        <strong className="font-medium text-foreground">{DEMO.codigoCadastro}</strong>.
      </p>
      {erro && (
        <p role="alert" className="text-body-sm text-destructive">
          {erro}
        </p>
      )}
    </aside>
  );
}
