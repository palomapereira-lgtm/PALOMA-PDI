export type Papel = "paciente" | "farmaceutico";

/** Resposta de GET /api/v1/auth/eu. */
export type Usuario = {
  papel: Papel;
  nome: string;
};

export type EstadoSessao = {
  usuario: Usuario | null;
  isLoading: boolean;
  error: string | null;
  /** Busca de novo quem está logado (usar depois de entrar). */
  recarregar: () => Promise<Usuario | null>;
  /** Apaga a sessão e volta para a tela de entrar do papel. */
  sair: () => Promise<void>;
};
