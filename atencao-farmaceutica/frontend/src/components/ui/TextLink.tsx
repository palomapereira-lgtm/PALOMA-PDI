import { Link, type LinkProps } from "react-router";
import { cn } from "@/lib/cn";

const variantesLink = {
  discreto: "text-label text-muted-foreground hover:text-brand",
  destaque: "font-medium text-brand hover:underline",
} as const;

/** Link de texto com área de toque de 44px. Aceita as props do `Link` do React Router. */
export type TextLinkProps = LinkProps & {
  variant?: keyof typeof variantesLink;
};

export function TextLink({ variant = "destaque", className, ...rest }: TextLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center rounded-sm",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        variantesLink[variant],
        typeof className === "string" ? className : undefined,
      )}
      {...rest}
    />
  );
}
