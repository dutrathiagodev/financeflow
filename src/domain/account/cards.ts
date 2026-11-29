import { somar } from "../shared/money";
import type { Cartao, Conta, Movimentacao } from "./types";

export function diaNoMes(base: string, meses: number, dia: number): string {
  const [ano, mes] = base.split("-").map(Number);
  const fim = new Date(Date.UTC(ano, mes + meses, 0));
  fim.setUTCDate(Math.min(dia, fim.getUTCDate()));
  return fim.toISOString().slice(0, 10);
}

export function faturaAberta(cartao: Cartao, movimentos: readonly Movimentacao[], hoje: string) {
  const { fechamentoDia, vencimentoDia } = cartao;
  const deslocamento = hoje >= diaNoMes(hoje, 0, fechamentoDia) ? 1 : 0;
  const inicio = diaNoMes(hoje, deslocamento - 1, fechamentoDia);
  const fim = diaNoMes(hoje, deslocamento, fechamentoDia);
  const venceNesteMes = diaNoMes(fim, 0, vencimentoDia);
  const vence = venceNesteMes > fim ? venceNesteMes : diaNoMes(fim, 1, vencimentoDia);
  const compras = movimentos.filter(m => m.tipo === "despesa" && m.cartaoId === cartao.id && m.data > inicio && m.data <= hoje);
  const fatura = somar(...compras.map(m => m.valor));
  return { fatura, disponivel: somar(cartao.limite, -fatura), vence, uso: Math.round(100 * fatura / cartao.limite) };
}

export function removerCartao<T extends Conta>(conta: T, id: string): T {
  return {
    ...conta,
    cartoes: conta.cartoes.filter(cartao => cartao.id !== id),
    movimentacoes: conta.movimentacoes.map(m => m.cartaoId === id ? { ...m, cartaoId: undefined } : m),
  };
}

/** Preserva o ciclo mesmo quando fevereiro encurta o mês de uma compra feita no dia 31. */
export function dataDaParcela(data: string, indice: number, fechamento: number) {
  const dia = Number(data.slice(-2));
  const alvo = diaNoMes(data, indice, dia);
  const aposFechamento = data > diaNoMes(data, 0, fechamento);
  if (aposFechamento && alvo <= diaNoMes(alvo, 0, fechamento)) {
    return diaNoMes(alvo, 1, 1);
  }
  return alvo;
}
