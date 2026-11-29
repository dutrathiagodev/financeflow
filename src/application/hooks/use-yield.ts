"use client";

import { useMemo } from "react";
import type { Investimento } from "@/domain/account/types";
import type { DadosDeMercado } from "@/domain/market/types";
import { estimarRendimentos, totaisDoRendimento } from "@/domain/market/yield";

/**
 * Rendimento estimado (RF23) derivado dos investimentos, das taxas de mercado e do dia de hoje.
 * So calcula: nada e guardado, e nada disso entra no saldo nem no total investido (RN13).
 * Enquanto `hoje` e "" (servidor), nao estima.
 */
export function useYield(investimentos: readonly Investimento[], dados: DadosDeMercado, hoje: string) {
  return useMemo(() => {
    const itens = hoje === "" ? [] : estimarRendimentos(investimentos, dados, hoje);
    return { itens, totais: totaisDoRendimento(itens) };
  }, [investimentos, dados, hoje]);
}
