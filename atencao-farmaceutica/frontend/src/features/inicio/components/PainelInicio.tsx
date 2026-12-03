import { AvisoResultado } from "@/components/layout/AvisoResultado";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { TextLink } from "@/components/ui/TextLink";
import { enderecoDaLoja, useLojaAtual } from "@/features/loja";
import { useInicio } from "../hooks/useInicio";
import { SUBTITULO_INICIO } from "../passos";
import { BlocoAgendar } from "./BlocoAgendar";
import { CartaoExame } from "./CartaoExame";
import { ComoFunciona } from "./ComoFunciona";
import { EsqueletoInicio } from "./EsqueletoInicio";
import { ListaResultadosRecentes } from "./ListaResultadosRecentes";

const TITULO_SECAO = "text-h3 font-bold text-foreground";

/**
 * Tela Início do paciente (layout aprovado em 03/12/2026): saudação, bloco de agendar com o
 * próximo exame, "Como funciona" discreto, exames disponíveis e os últimos resultados.
 * Celular primeiro; o computador ganha colunas.
 */
export function PainelInicio() {
  const { data, isLoading, error, recarregar } = useInicio();
  const { loja } = useLojaAtual();

  if (error) return <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />;
  if (isLoading || !data) return <EsqueletoInicio />;

  const proximo = data.agendamentos[0] ?? null;
  const seloPreparoProximo = proximo
    ? (data.exames.find((exame) => exame.id === proximo.exame.id)?.seloPreparo ?? null)
    : null;

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 font-bold text-foreground md:text-h1 md:font-bold">Olá, {data.primeiroNome}</h1>
        <p className="text-body text-muted-foreground">{SUBTITULO_INICIO}</p>
      </div>

      <BlocoAgendar
        nomesExames={data.exames.map((exame) => exame.nome)}
        proximo={proximo}
        seloPreparoProximo={seloPreparoProximo}
      />

      <ComoFunciona />

      <section className="flex flex-col gap-3" aria-labelledby="inicio-exames">
        <h2 id="inicio-exames" className={TITULO_SECAO}>
          Exames disponíveis
        </h2>
        {data.exames.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nenhum exame disponível no momento.</p>
        ) : (
          <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-0.5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
            {data.exames.map((exame) => (
              <CartaoExame key={exame.id} exame={exame} />
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-resultados">
        <div className="flex items-center justify-between gap-2">
          <h2 id="inicio-resultados" className={TITULO_SECAO}>
            Meus resultados
          </h2>
          <TextLink to="/meus-resultados" className="text-body-sm">
            Ver todos
          </TextLink>
        </div>
        <ListaResultadosRecentes resultados={data.resultados} />
        <AvisoResultado />
      </section>

      {loja && (
        <p className="text-center text-label text-muted-foreground md:hidden">
          por Radar Saúde · {enderecoDaLoja(loja)}
        </p>
      )}
    </div>
  );
}
