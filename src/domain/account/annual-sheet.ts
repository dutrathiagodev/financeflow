import { somar } from "../shared/money";
import { CATEGORIAS } from "./categories";
import { faixaDoMes } from "./months";
import type { Investimento, Movimentacao } from "./types";

export type LinhaAnual = { titulo: string; meses: number[]; total: number | null };
const dozeMeses = () => Array<number>(12).fill(0);

function linha(titulo: string, meses: number[], total: number | null = somar(...meses)): LinhaAnual {
  return { titulo, meses, total };
}

function categorias(nomes: readonly string[]) {
  return new Map(nomes.map(nome => [nome, dozeMeses()]));
}

function fecharSecao(grupo: Map<string, number[]>, titulo: string) {
  const linhas = Array.from(grupo, ([nome, meses]) => linha(nome, meses));
  const totais = dozeMeses().map((_, i) => somar(...linhas.map(l => l.meses[i])));
  return { linhas, subtotal: linha(titulo, totais) };
}

export function planilhaDoAno(ano: number, movimentos: readonly Movimentacao[], investimentos: readonly Investimento[]) {
  const prefixo = String(ano).padStart(4, "0") + "-";
  const grupos = { receita: categorias(CATEGORIAS.receita), despesa: categorias(CATEGORIAS.despesa) };
  for (const m of movimentos) {
    if (!m.data.startsWith(prefixo)) continue;
    const grupo = grupos[m.tipo];
    const meses = grupo.get(m.categoria) ?? dozeMeses();
    const i = Number(m.data.slice(5, 7)) - 1;
    meses[i] = somar(meses[i], m.tipo === "receita" ? m.valor : -m.valor);
    grupo.set(m.categoria, meses);
  }
  const receitas = fecharSecao(grupos.receita, "Total de receitas");
  const despesas = fecharSecao(grupos.despesa, "Total de despesas");
  const sobra = linha("Sobra do mês", receitas.subtotal.meses.map((v, i) => somar(v, despesas.subtotal.meses[i])));
  let saldo = faixaDoMes(movimentos, prefixo + "01").saldoAnterior;
  const anterior = dozeMeses();
  const fim = sobra.meses.map((v, i) => {
    anterior[i] = saldo;
    saldo = somar(saldo, v);
    return saldo;
  });
  const investido = dozeMeses();
  for (const inv of investimentos) {
    if (!inv.data.startsWith(prefixo)) continue;
    const i = Number(inv.data.slice(5, 7)) - 1;
    investido[i] = somar(investido[i], inv.operacao === "aporte" ? inv.valor : -inv.valor);
  }
  return { ano, anterior: linha("Saldo anterior", anterior, null), receitas, despesas, sobra,
    fim: linha("Saldo no fim do mês", fim, saldo), investimento: linha("Investido no mês (aportes − resgates)", investido) };
}
export type PlanilhaAnual = ReturnType<typeof planilhaDoAno>;
