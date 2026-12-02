import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ApiError, api, mensagemDeErro } from "@/lib/api";
import type { EstadoSessao, Usuario } from "../types";

const DESTINO_AO_SAIR = { paciente: "/", farmaceutico: "/farmaceutico/login" } as const;

/** Dono do estado da sessão: lê GET /auth/eu (401 = ninguém logado) e faz o sair. */
export function useEstadoSessao(): EstadoSessao {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const usuarioRef = useRef<Usuario | null>(null);

  const recarregar = useCallback(async (): Promise<Usuario | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const eu = await api.get<Usuario>("/auth/eu");
      usuarioRef.current = eu;
      setUsuario(eu);
      return eu;
    } catch (erro) {
      usuarioRef.current = null;
      setUsuario(null);
      if (!(erro instanceof ApiError && erro.status === 401)) setError(mensagemDeErro(erro));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  const sair = useCallback(async () => {
    const papel = usuarioRef.current?.papel ?? "paciente";
    try {
      await api.post("/auth/sair");
    } catch {
      // Mesmo se a API falhar, a tela esquece a sessão e volta para o login.
    }
    usuarioRef.current = null;
    setUsuario(null);
    navigate(DESTINO_AO_SAIR[papel], { replace: true });
  }, [navigate]);

  return { usuario, isLoading, error, recarregar, sair };
}
