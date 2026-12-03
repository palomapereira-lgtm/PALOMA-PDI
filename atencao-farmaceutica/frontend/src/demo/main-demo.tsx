/**
 * Entrada da demonstração (demo.html → `npm run build:demo`). Instala a API falsa ANTES de
 * qualquer tela montar e usa um roteador em memória: a página publicada roda num iframe
 * em que o endereço não pode mudar, e também precisa abrir direto do arquivo (file://).
 */
import { instalarApiFalsa } from "./instalarApiFalsa";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router";
import { rotas } from "@/app/listaDeRotas";
import "@/styles/globals.css";

instalarApiFalsa();

const roteador = createMemoryRouter(rotas, { initialEntries: ["/"] });

const raiz = document.getElementById("root");
if (!raiz) throw new Error("Elemento #root não encontrado no demo.html.");

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
);
