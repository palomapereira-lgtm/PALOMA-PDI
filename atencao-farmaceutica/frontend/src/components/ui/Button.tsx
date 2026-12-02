import type { ComponentPropsWithoutRef } from "react";
import { classesBotao, type TamanhoBotao, type VarianteBotao } from "./estiloBotao";

/**
 * Botão de ação. Aceita os atributos nativos de `<button>` (onClick, disabled, type, aria-*).
 * `type` padrão é "button"; use `type="submit"` em formulários.
 */
export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: VarianteBotao;
  size?: TamanhoBotao;
};

export function Button({ variant = "primary", size = "md", type = "button", className, ...rest }: ButtonProps) {
  return <button type={type} className={classesBotao(variant, size, className)} {...rest} />;
}
