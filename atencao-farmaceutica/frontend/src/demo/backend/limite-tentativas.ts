// Cópia fiel de backend/src/shared/auth/limite-tentativas.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
/**
 * Limite simples de tentativas de login, em memória (research.md R4).
 * Some ao reiniciar a API; suficiente para a v1 com uma instância.
 */
export type LimiteTentativas = {
  bloqueado: (chave: string, agora?: number) => boolean;
  registrarFalha: (chave: string, agora?: number) => void;
  limpar: (chave: string) => void;
};

export const criarLimiteTentativas = (maximo = 10, janelaMs = 15 * 60 * 1000): LimiteTentativas => {
  const falhas = new Map<string, { quantidade: number; inicio: number }>();

  const atual = (chave: string, agora: number) => {
    const registro = falhas.get(chave);
    if (!registro || agora - registro.inicio > janelaMs) {
      falhas.delete(chave);
      return undefined;
    }
    return registro;
  };

  return {
    bloqueado(chave, agora = Date.now()) {
      return (atual(chave, agora)?.quantidade ?? 0) >= maximo;
    },
    registrarFalha(chave, agora = Date.now()) {
      const registro = atual(chave, agora);
      if (registro) registro.quantidade += 1;
      else falhas.set(chave, { quantidade: 1, inicio: agora });
    },
    limpar(chave) {
      falhas.delete(chave);
    },
  };
};
