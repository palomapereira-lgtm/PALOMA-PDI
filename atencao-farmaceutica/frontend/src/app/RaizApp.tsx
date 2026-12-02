import { Outlet, ScrollRestoration } from "react-router";
import { TestBanner } from "@/components/layout/TestBanner";
import { ToastProvider } from "@/components/ui/Toast";
import { LojaProvider } from "@/features/loja";
import { SessaoProvider } from "@/features/sessao";

/** Raiz de todas as telas: faixa de teste, dados da loja, sessão e avisos. */
export function RaizApp() {
  return (
    <LojaProvider>
      <SessaoProvider>
        <ToastProvider>
          <TestBanner />
          <Outlet />
          <ScrollRestoration />
        </ToastProvider>
      </SessaoProvider>
    </LojaProvider>
  );
}
