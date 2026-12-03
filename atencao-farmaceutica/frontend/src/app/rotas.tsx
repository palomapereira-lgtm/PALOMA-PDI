import { createBrowserRouter } from "react-router";
import { rotas } from "./listaDeRotas";

export { rotas };

/** Roteador do app de verdade (endereço do navegador). A demonstração usa um em memória. */
export const roteador = createBrowserRouter(rotas);
