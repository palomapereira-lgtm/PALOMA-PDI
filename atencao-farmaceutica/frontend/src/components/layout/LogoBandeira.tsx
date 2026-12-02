import { useState } from "react";
import { cn } from "@/lib/cn";

const alturas = {
  sm: "h-5",
  md: "h-7 md:h-9",
  lg: "h-12",
} as const;

type LogoBandeiraProps = {
  nome: string;
  logoUrl: string | null;
  size?: keyof typeof alturas;
  className?: string;
};

/** Logo da bandeira. Sem arquivo ou se a imagem não carregar, mostra o nome em texto. */
export function LogoBandeira({ nome, logoUrl, size = "md", className }: LogoBandeiraProps) {
  const [urlComFalha, setUrlComFalha] = useState<string | null>(null);

  if (!logoUrl || urlComFalha === logoUrl) {
    return <span className={cn("text-body-sm font-bold whitespace-nowrap text-brand", className)}>{nome}</span>;
  }

  return (
    <img
      src={logoUrl}
      alt={nome}
      onError={() => setUrlComFalha(logoUrl)}
      className={cn("w-auto object-contain", alturas[size], className)}
    />
  );
}
