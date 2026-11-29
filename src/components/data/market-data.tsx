"use client";

import { useState } from "react";
import { useMarket } from "@/application/hooks/use-market";
import { useToday } from "@/application/hooks/use-today";
import { useYield } from "@/application/hooks/use-yield";
import { MarketPanel } from "@/components/sections/investimentos/market-panel";
import { YieldPanel } from "@/components/sections/investimentos/yield-panel";
import type { Investimento } from "@/domain/account/types";
import type { DadosDeMercado } from "@/domain/market/types";
import { criarMercadoDoNavegador } from "@/infrastructure/composition";

type MarketDataProps = {
  /** Aportes e resgates, para estimar o rendimento com as taxas de mercado (RF23). */
  investimentos: readonly Investimento[];
};

const SEM_DADOS: DadosDeMercado = {};

/**
 * Ponto de ligacao do mercado (clean-architecture.md): e o unico componente que conhece a
 * composicao dos adaptadores reais. Entrega o estado pronto ao painel de mercado e as taxas ao
 * quadro de rendimento; os dois so recebem dados, nao sabem de onde vieram.
 */
export function MarketData({ investimentos }: MarketDataProps) {
  // Criado uma vez por montagem; so toca em fetch e localStorage quando o efeito do hook roda.
  const [deps] = useState(criarMercadoDoNavegador);
  const { estado, carregando, atualizar } = useMarket(deps);
  const hoje = useToday();
  const { itens, totais } = useYield(investimentos, estado?.dados ?? SEM_DADOS, hoje);

  return (
    <div className="grid gap-4">
      <MarketPanel estado={estado} carregando={carregando} onAtualizar={atualizar} />
      <YieldPanel itens={itens} totais={totais} />
    </div>
  );
}
