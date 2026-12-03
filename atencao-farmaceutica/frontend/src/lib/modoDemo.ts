/**
 * Modo demonstração (`npm run build:demo`): o app roda sozinho no navegador, com uma API
 * falsa em memória (src/demo). Fora dele, nada muda.
 */
export const MODO_DEMO = import.meta.env.VITE_DEMO === "true";

/** Imprimir, baixar arquivo e copiar ficam bloqueados onde a demonstração é publicada. */
export const AVISO_ACAO_DESATIVADA = "Na demonstração esta ação fica desativada.";

/** Endereço mostrado no Divulgar durante a demonstração (a página não tem um endereço próprio). */
export const LINK_DEMO = "https://radar-saude.exemplo/";
