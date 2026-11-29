import type { DependenciasDoMercado } from "@/application/ports/market-repository";
import { criarRepositorioDeMercado } from "./market/http-market-repository";
import { criarCacheDeMercado } from "./storage/market-cache";

/**
 * Unico lugar que liga as portas aos adaptadores reais (clean-architecture.md). Roda no
 * navegador: so toca em window, fetch e localStorage quando as funcoes sao chamadas.
 */
export function criarMercadoDoNavegador(): DependenciasDoMercado {
  return {
    repositorio: criarRepositorioDeMercado((url, init) => fetch(url, init)),
    cache: criarCacheDeMercado(() => globalThis.localStorage ?? null),
    agora: () => Date.now(),
    online: () => globalThis.navigator?.onLine ?? true,
  };
}
