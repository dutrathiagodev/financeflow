import type { CacheDeMercado, DadosDeMercado } from "@/domain/market/types";

/** O que a busca trouxe. O que nao carregou fica de fora de `dados`. */
export type RespostaDeMercado = {
  dados: DadosDeMercado;
  /** true quando toda requisicao falhou por falta de rede (nao por erro da API). */
  semRede: boolean;
};

/**
 * Porta de leitura dos indicadores publicos (RF22). Quem implementa nunca lanca: falha de
 * rede, de HTTP ou resposta invalida viram dados ausentes (RN14).
 */
export interface MarketRepository {
  buscar(): Promise<RespostaDeMercado>;
}

/** Porta do cache de 1 hora. Ler e gravar nunca lancam: storage cheio ou bloqueado e ignorado. */
export interface MarketCache {
  ler(): CacheDeMercado | null;
  guardar(cache: CacheDeMercado): void;
}

/** Tudo que o caso de uso precisa de fora. Os adaptadores sao ligados em infrastructure/composition. */
export type DependenciasDoMercado = {
  repositorio: MarketRepository;
  cache: MarketCache;
  /** Relogio em ms. Injetado para o teste nao depender da hora real. */
  agora: () => number;
  /** O aparelho acha que esta com internet? (navigator.onLine) */
  online: () => boolean;
};
