/**
 * Acesso à API do próprio site (`/api/v1/...`). O Vite repassa para o serviço da API,
 * então o cookie de sessão é de mesma origem: sem CORS e sem token no navegador.
 */

const BASE = "/api/v1";
export const MENSAGEM_ERRO_PADRAO = "Não foi possível concluir. Tente novamente.";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type Metodo = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type OpcoesRequisicao = {
  method?: Metodo;
  body?: unknown;
  signal?: AbortSignal;
};

type CorpoDeErro = {
  error?: { code?: unknown; message?: unknown; details?: unknown };
};

function ehCorpoDeErro(valor: unknown): valor is CorpoDeErro {
  return typeof valor === "object" && valor !== null && "error" in valor;
}

async function lerJson(resposta: Response): Promise<unknown> {
  const texto = await resposta.text();
  if (!texto) return undefined;
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
}

function montarErro(status: number, corpo: unknown): ApiError {
  if (ehCorpoDeErro(corpo) && corpo.error) {
    const { code, message, details } = corpo.error;
    return new ApiError(
      status,
      typeof code === "string" ? code : "ERRO",
      typeof message === "string" && message ? message : MENSAGEM_ERRO_PADRAO,
      details,
    );
  }
  return new ApiError(status, "ERRO", MENSAGEM_ERRO_PADRAO);
}

/**
 * Faz a requisição e devolve o JSON da resposta. `caminho` começa com "/" e é relativo
 * a `/api/v1` (ex.: "/loja"). Pedidos que mudam dados sempre enviam JSON (ao menos `{}`),
 * porque a API só aceita `Content-Type: application/json` nesses métodos.
 */
export async function requisitar<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const method = opcoes.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: string | undefined;
  if (method !== "GET") {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opcoes.body ?? {});
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method,
      headers,
      body,
      credentials: "same-origin",
      signal: opcoes.signal,
    });
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === "AbortError") throw erro;
    throw new ApiError(0, "SEM_CONEXAO", MENSAGEM_ERRO_PADRAO);
  }

  const corpo = await lerJson(resposta);
  if (!resposta.ok) throw montarErro(resposta.status, corpo);
  return corpo as T;
}

export const api = {
  get: <T>(caminho: string, signal?: AbortSignal) => requisitar<T>(caminho, { signal }),
  post: <T>(caminho: string, body?: unknown) => requisitar<T>(caminho, { method: "POST", body }),
  patch: <T>(caminho: string, body?: unknown) => requisitar<T>(caminho, { method: "PATCH", body }),
  delete: <T>(caminho: string, body?: unknown) => requisitar<T>(caminho, { method: "DELETE", body }),
};

/** Mensagem pronta para mostrar à pessoa a partir de qualquer erro. */
export function mensagemDeErro(erro: unknown, padrao: string = MENSAGEM_ERRO_PADRAO): string {
  return erro instanceof ApiError ? erro.message : padrao;
}
