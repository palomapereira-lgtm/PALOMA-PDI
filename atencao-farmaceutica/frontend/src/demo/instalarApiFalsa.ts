/**
 * Troca o `window.fetch` por uma versão que responde `/api/v1/...` e `/health` com a API
 * falsa em memória (servidor.ts). Qualquer outro endereço segue para o fetch original.
 * Precisa rodar antes do app montar (é o primeiro import de main-demo.tsx).
 */
import { atender } from './servidor';

/** Pequena espera para a tela se comportar como com uma API de verdade (carregando…). */
const ESPERA_MS = 120;

const caminhoDaApi = (url: string): URL | null => {
  // Só caminhos relativos à raiz, como os que src/lib/api.ts monta. Não depende de
  // window.location (a página pode estar em file:// ou dentro de um iframe sem endereço).
  if (!url.startsWith('/api/v1/') && url !== '/health' && !url.startsWith('/health/') && !url.startsWith('/health?')) {
    return null;
  }
  return new URL(url, 'http://demo.invalid');
};

const lerCabecalho = (headers: HeadersInit | undefined, nome: string): string => {
  if (!headers) return '';
  return new Headers(headers).get(nome) ?? '';
};

const erroDeAborto = () => new DOMException('The operation was aborted.', 'AbortError');

export function instalarApiFalsa(): void {
  const fetchOriginal = window.fetch.bind(window);

  window.fetch = async (entrada: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const ehRequest = typeof Request !== 'undefined' && entrada instanceof Request;
    const url = ehRequest ? entrada.url : String(entrada);
    const alvo = caminhoDaApi(url);
    if (!alvo) return fetchOriginal(entrada, init);

    const metodo = (init?.method ?? (ehRequest ? entrada.method : 'GET')).toUpperCase();
    const cabecalhos = init?.headers ?? (ehRequest ? entrada.headers : undefined);
    const sinal = init?.signal ?? (ehRequest ? entrada.signal : undefined);
    const textoCorpo =
      typeof init?.body === 'string' ? init.body : ehRequest && metodo !== 'GET' ? await entrada.clone().text() : '';

    if (sinal?.aborted) throw erroDeAborto();
    await new Promise<void>((resolver, rejeitar) => {
      const temporizador = setTimeout(resolver, ESPERA_MS);
      sinal?.addEventListener('abort', () => {
        clearTimeout(temporizador);
        rejeitar(erroDeAborto());
      });
    });

    // express.json(): sem corpo → {}; corpo inválido não acontece (o app sempre manda JSON).
    let corpo: unknown = {};
    if (textoCorpo) {
      try {
        corpo = JSON.parse(textoCorpo) as unknown;
      } catch {
        corpo = {};
      }
    }

    const resposta = atender({
      metodo,
      caminho: alvo.pathname,
      query: Object.fromEntries(alvo.searchParams),
      corpo,
      ehJson: lerCabecalho(cabecalhos, 'content-type').includes('application/json'),
    });

    if (resposta.corpo === undefined) return new Response(null, { status: resposta.status });
    return new Response(JSON.stringify(resposta.corpo), {
      status: resposta.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  };
}
