"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  adicionarMovimentacao,
  excluirMovimentacao,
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
  const [excluida, setExcluida] = useState<ExclusaoDesfazivel | null>(null);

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
    (id: string) => {
      const posicao = posicaoDe(movimentacoes, id);
      if (!posicao) return;
      setExcluida({ movimentacao: movimentacoes[posicao.indice], posicao });
      atualizar(atual => ({ ...atual, movimentacoes: excluirMovimentacao(atual.movimentacoes, id) }));
    },
    [atualizar, movimentacoes],
  );

  const desfazerExclusao = useCallback(() => {
    if (!excluida) return;
    atualizar(atual => {
      const m = excluida.movimentacao;
      const restaurada = atual.cartoes.some(c => c.id === m.cartaoId) ? m : { ...m, cartaoId: undefined };
      return { ...atual, movimentacoes: restaurarMovimentacao(atual.movimentacoes, restaurada, excluida.posicao) };
    });
    setExcluida(null);
  }, [excluida, atualizar]);

  /** A exclusao fica definitiva: nao ha mais o que desfazer. */
  const confirmarExclusao = useCallback(() => setExcluida(null), []);

  return {
    movimentacoes,
    resumo,
    hoje: hojeLocal,
    adicionar,
    excluir,
    /** Id da movimentacao que o "Desfazer" devolveria; null quando nao ha o que desfazer. */
    exclusaoPendente: excluida?.movimentacao.id ?? null,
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
