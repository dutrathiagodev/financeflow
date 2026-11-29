import { CORES_DO_CARTAO } from "./categories";
import { falha, ok, type Result } from "../shared/result";
import { lerValor, somar } from "../shared/money";
import type { Cartao, Conta, Movimentacao } from "./types";

type DadosCartao = Omit<Cartao, "id">;
export type RascunhoCartao = Record<keyof DadosCartao, string>;
export type ErrosCartao = Partial<Record<keyof DadosCartao, string>>;

export function validarCartao(r: RascunhoCartao): Result<DadosCartao, ErrosCartao> {
  const erros: ErrosCartao = {};
  const nome = r.nome.trim();
  const limite = lerValor(r.limite);
  const cor = CORES_DO_CARTAO.find(c => c === r.cor);
  const fechamentoDia = Number(r.fechamentoDia);
  const vencimentoDia = Number(r.vencimentoDia);
  const diaValido = (dia: number) => Number.isInteger(dia) && dia >= 1 && dia <= 31;
  if (!nome) erros.nome = "Informe o nome do cartão.";
  if (!limite || limite <= 0) erros.limite = "Informe um limite maior que zero.";
  if (!cor) erros.cor = "Selecione uma cor da lista.";
  if (!diaValido(fechamentoDia)) erros.fechamentoDia = "Informe um dia de fechamento entre 1 e 31.";
  if (!diaValido(vencimentoDia)) erros.vencimentoDia = "Informe um dia de vencimento entre 1 e 31.";
  if (Object.keys(erros).length || !cor || limite === null) return falha(erros);
  return ok({ nome, limite, cor, fechamentoDia, vencimentoDia });
}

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
