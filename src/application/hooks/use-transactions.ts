"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  adicionarMovimentacao,
  posicaoDe,
  restaurarMovimentacao,
  type PosicaoOriginal,
} from "@/domain/account/operations";
import { resumir } from "@/domain/account/summary";
import type {
  ErrosDoFormulario,
  Movimentacao,
  RascunhoMovimentacao,
} from "@/domain/account/types";
import type { Result } from "@/domain/shared/result";
import { useAccount } from "./use-account";
import { useToday } from "./use-today";

/** A ultima movimentacao excluida e onde ela estava, para o "Desfazer". */
type ExclusaoDesfazivel = { movimentacao: Movimentacao; posicao: PosicaoOriginal };

/**
 * Estado das movimentacoes. So orquestra: le o estado, chama a funcao pura do dominio e guarda
 * o resultado na conta compartilhada entre as telas.
 */
export function useTransactionsState() {
  const { conta, atualizar } = useAccount();
  const { movimentacoes } = conta;

  // So a ultima exclusao pode ser desfeita; ela vira definitiva quando o aviso some (RF04).
  const [excluida, setExcluida] = useState<ExclusaoDesfazivel[]>([]);

  const hojeLocal = useToday();

  // Totais derivados da lista inteira, nunca guardados nem filtrados (RN01).
  const resumo = useMemo(() => resumir(movimentacoes, hojeLocal), [movimentacoes, hojeLocal]);

  const adicionar = useCallback(
    (rascunho: RascunhoMovimentacao): Result<Movimentacao[], ErrosDoFormulario> => {
      let resultado: Result<Movimentacao[], ErrosDoFormulario> = { ok: false, erro: {} };
      atualizar(atual => {
        resultado = adicionarMovimentacao(atual.movimentacoes, rascunho, undefined, atual.cartoes);
        return resultado.ok ? { ...atual, movimentacoes: resultado.valor } : atual;
      });
      return resultado;
    },
    [atualizar],
  );

  const excluir = useCallback(
    (id: string, todoGrupo = false) => {
      atualizar(atual => {
        const lista = atual.movimentacoes;
        const alvo = lista.find(m => m.id === id);
        if (!alvo) return atual;
        const grupo = todoGrupo ? alvo.parcela?.grupo : undefined;
        const removidas = lista.filter(m => m.id === id || (grupo && m.parcela?.grupo === grupo));
        const ids = new Set(removidas.map(m => m.id));
        setExcluida(removidas.map(m => ({ movimentacao: m, posicao: posicaoDe(lista, m.id)! })));
        return { ...atual, movimentacoes: lista.filter(m => !ids.has(m.id)) };
      });
    },
    [atualizar],
  );

  const desfazerExclusao = useCallback(() => {
    if (!excluida.length) return;
    atualizar(atual => {
      const lista = excluida.reduceRight((restantes, { movimentacao: m, posicao }) => {
        const restaurada = atual.cartoes.some(c => c.id === m.cartaoId) ? m : { ...m, cartaoId: undefined };
        return restaurarMovimentacao(restantes, restaurada, posicao);
      }, atual.movimentacoes);
      return { ...atual, movimentacoes: lista };
    });
    setExcluida([]);
  }, [excluida, atualizar]);

  /** A exclusao fica definitiva: nao ha mais o que desfazer. */
  const confirmarExclusao = useCallback(() => setExcluida([]), []);

  return {
    movimentacoes,
    resumo,
    hoje: hojeLocal,
    adicionar,
    excluir,
    /** Id da movimentacao que o "Desfazer" devolveria; null quando nao ha o que desfazer. */
    exclusaoPendente: excluida[0]?.movimentacao.id ?? null,
    desfazerExclusao,
    confirmarExclusao,
  };
}

export type TransactionsApi = ReturnType<typeof useTransactionsState>;

export const TransactionsContext = createContext<TransactionsApi | null>(null);

/** As movimentacoes compartilhadas entre as telas. Precisa estar dentro do TransactionsProvider. */
export function useTransactions(): TransactionsApi {
  const api = useContext(TransactionsContext);
  if (!api) throw new Error("useTransactions precisa estar dentro do TransactionsProvider.");
  return api;
}
