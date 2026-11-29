"use client";

import { useState } from "react";
import { useMarket } from "@/application/hooks/use-market";
import { criarMercadoDoNavegador } from "@/infrastructure/composition";
import { MarketPanel } from "@/components/sections/investimentos/market-panel";

/**
 * Ponto de ligacao do painel de mercado (clean-architecture.md): e o unico componente que
 * conhece a composicao dos adaptadores reais. O painel em si so recebe estado pronto.
 */
export function MarketData() {
  // Criado uma vez por montagem; so toca em fetch e localStorage quando o efeito do hook roda.
  const [deps] = useState(criarMercadoDoNavegador);
  const { estado, carregando, atualizar } = useMarket(deps);
  return <MarketPanel estado={estado} carregando={carregando} onAtualizar={atualizar} />;
}
