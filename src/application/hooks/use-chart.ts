"use client";

import { useMemo } from "react";
import type { Investimento, Movimentacao } from "@/domain/account/types";
import {
  investidoPorMes,
  janelaDeMeses,
  receitasEDespesasPorMes,
  totaisDoPeriodo,
  variacaoDoInvestido,
  type Janela,
} from "@/domain/market/chart";

/**
 * Serie de receitas e despesas da janela escolhida (RF21), com a soma do periodo.
 * So orquestra: o calculo e do dominio e so refaz quando a lista, o dia ou o periodo mudam.
 * `hoje` vazio (antes de o navegador dizer a data) devolve tudo vazio.
 */
export function useReceitasEDespesas(movimentacoes: readonly Movimentacao[], hoje: string, janela: Janela) {
  return useMemo(() => {
    const pontos = receitasEDespesasPorMes(movimentacoes, janelaDeMeses(hoje, janela), hoje);
    return { pontos, totais: totaisDoPeriodo(pontos) };
  }, [movimentacoes, hoje, janela]);
}

/** Serie do total investido da janela escolhida (RF21) e a variacao no periodo. */
export function useInvestidoPorMes(investimentos: readonly Investimento[], hoje: string, janela: Janela) {
  return useMemo(() => {
    const meses = janelaDeMeses(hoje, janela);
    return { pontos: investidoPorMes(investimentos, meses), variacao: variacaoDoInvestido(investimentos, meses) };
  }, [investimentos, hoje, janela]);
}
