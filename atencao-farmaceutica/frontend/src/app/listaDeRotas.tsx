import type { RouteObject } from "react-router";
import { LayoutFarmacia } from "./LayoutFarmacia";
import { LayoutPaciente } from "./LayoutPaciente";
import { RaizApp } from "./RaizApp";
import { Agenda } from "./paginas/Agenda";
import { Agendar } from "./paginas/Agendar";
import { CriarConta } from "./paginas/CriarConta";
import { Divulgar } from "./paginas/Divulgar";
import { EditarAtendimento } from "./paginas/EditarAtendimento";
import { Entrar } from "./paginas/Entrar";
import { EntrarFarmaceutico } from "./paginas/EntrarFarmaceutico";
import { ErroPagina } from "./paginas/ErroPagina";
import { FichaPaciente } from "./paginas/FichaPaciente";
import { Inicio } from "./paginas/Inicio";
import { MeusResultados } from "./paginas/MeusResultados";
import { NaoEncontrada } from "./paginas/NaoEncontrada";
import { NovoPaciente } from "./paginas/NovoPaciente";
import { Pacientes } from "./paginas/Pacientes";
import { Painel } from "./paginas/Painel";
import { RegistrarResultado } from "./paginas/RegistrarResultado";

/**
 * As 14 telas do Radar Saúde (referencia/LOVABLE.md, "Mapa de rotas"), a 404 e a tela de erro.
 * Só a lista: o app usa `roteador` (rotas.tsx) e a demonstração cria um roteador em memória.
 */
export const rotas: RouteObject[] = [
  {
    element: <RaizApp />,
    errorElement: <ErroPagina />,
    children: [
      { path: "/", element: <Entrar /> },
      { path: "/criar-conta", element: <CriarConta /> },
      { path: "/farmaceutico/login", element: <EntrarFarmaceutico /> },
      {
        element: <LayoutPaciente />,
        children: [
          { path: "/inicio", element: <Inicio /> },
          { path: "/agendar", element: <Agendar /> },
          { path: "/meus-resultados", element: <MeusResultados /> },
        ],
      },
      {
        path: "/farmaceutico",
        element: <LayoutFarmacia />,
        children: [
          { index: true, element: <Agenda /> },
          { path: "pacientes", element: <Pacientes /> },
          { path: "pacientes/novo", element: <NovoPaciente /> },
          { path: "pacientes/:id", element: <FichaPaciente /> },
          { path: "pacientes/:id/atendimentos/novo", element: <RegistrarResultado /> },
          { path: "pacientes/:id/atendimentos/:atendimentoId/editar", element: <EditarAtendimento /> },
          { path: "painel", element: <Painel /> },
          { path: "divulgar", element: <Divulgar /> },
        ],
      },
      { path: "*", element: <NaoEncontrada /> },
    ],
  },
];
