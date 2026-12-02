import { cn } from "@/lib/cn";

/** Mesmo visual do `TextField` para `<select>` e `<textarea>`, que o primitivo não cobre. */
export function classesCampo(className?: string) {
  return cn(
    "min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-body text-foreground",
    "placeholder:text-subtle-foreground",
    "outline-none focus:border-primary focus:ring-2 focus:ring-highlight",
    "disabled:cursor-not-allowed disabled:bg-muted",
    "aria-invalid:border-destructive",
    className,
  );
}
