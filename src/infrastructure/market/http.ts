/** Funcao com a mesma forma do fetch. Injetada para o teste nao ir a internet de verdade. */
export type Fetcher = (url: string, init?: { signal?: AbortSignal }) => Promise<Response>;

/** Quanto esperar por uma API antes de desistir. Mercado lento nunca pode prender a tela. */
export const TEMPO_LIMITE_MS = 8_000;

export type RespostaHttp =
  | { tipo: "ok"; json: unknown }
  /** O pedido nem chegou: sem rede, DNS, CORS bloqueado ou tempo esgotado. */
  | { tipo: "rede" }
  /** A API respondeu, mas com erro (status fora de 2xx) ou com corpo que nao e JSON. */
  | { tipo: "erro" };

/** GET que devolve JSON sem nunca lancar excecao. */
export async function buscarJson(
  fetcher: Fetcher,
  url: string,
  tempoLimiteMs: number = TEMPO_LIMITE_MS,
): Promise<RespostaHttp> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), tempoLimiteMs);
  try {
    const resposta = await fetcher(url, { signal: controle.signal });
    if (!resposta.ok) return { tipo: "erro" };
    try {
      return { tipo: "ok", json: await resposta.json() };
    } catch {
      return { tipo: "erro" };
    }
  } catch {
    return { tipo: "rede" };
  } finally {
    clearTimeout(timer);
  }
}
