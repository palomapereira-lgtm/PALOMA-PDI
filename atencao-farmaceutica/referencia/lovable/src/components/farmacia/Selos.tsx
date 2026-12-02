export const seloConta = (temConta: boolean) => temConta
  ? <span className="rounded-full bg-secondary px-3 py-1 text-label font-medium text-secondary-foreground">Tem conta no app</span>
  : <span className="rounded-full bg-muted px-3 py-1 text-label font-medium text-muted-foreground">Sem conta</span>;
export const seloCronico = <span className="rounded-full bg-warning-bg px-3 py-1 text-label font-medium text-warning-fg">Crônico</span>;
