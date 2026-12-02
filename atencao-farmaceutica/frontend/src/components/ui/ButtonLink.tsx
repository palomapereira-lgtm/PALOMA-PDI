import { Link, type LinkProps } from "react-router";
import { classesBotao, type TamanhoBotao, type VarianteBotao } from "./estiloBotao";

/** Navegação com cara de botão (ex.: "Agendar exame"). Aceita as props do `Link` do React Router. */
export type ButtonLinkProps = LinkProps & {
  variant?: VarianteBotao;
  size?: TamanhoBotao;
};

export function ButtonLink({ variant = "primary", size = "md", className, ...rest }: ButtonLinkProps) {
  return <Link className={classesBotao(variant, size, typeof className === "string" ? className : undefined)} {...rest} />;
}
