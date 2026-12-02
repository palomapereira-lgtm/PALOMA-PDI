import { Construction } from "lucide-react";

export function Placeholder({ title }: { title: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-h2 text-foreground">{title}</h1>
      <div className="card-surface mt-4 flex items-center gap-3 p-4 text-body text-muted-foreground">
        <Construction className="size-5 text-brand" aria-hidden />
        Em construção
      </div>
    </div>
  );
}
