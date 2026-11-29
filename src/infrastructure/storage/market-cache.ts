import type { MarketCache } from "@/application/ports/market-repository";
import { lerCacheDeMercado } from "@/domain/market/parse";

/** Chave do localStorage (PRD secao 5). O "v1" deixa trocar o formato no futuro sem quebrar. */
export const CHAVE_DO_MERCADO = "financeflow:mercado:v1";

type Armazenamento = Pick<Storage, "getItem" | "setItem">;

/**
 * Cache de mercado no localStorage. `obter` e chamado a cada uso (nao na criacao), porque no
 * servidor nao existe localStorage e no navegador ele pode estar bloqueado. Qualquer falha
 * vira "sem cache": o painel so busca de novo.
 */
export function criarCacheDeMercado(obter: () => Armazenamento | null): MarketCache {
  return {
    ler() {
      try {
        const armazenamento = obter();
        return armazenamento ? lerCacheDeMercado(armazenamento.getItem(CHAVE_DO_MERCADO)) : null;
      } catch {
        return null;
      }
    },
    guardar(cache) {
      try {
        obter()?.setItem(CHAVE_DO_MERCADO, JSON.stringify(cache));
      } catch {
        // Storage cheio ou bloqueado: o app segue sem guardar (RN14).
      }
    },
  };
}
