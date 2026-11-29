import { contaNosTotais } from "../account/summary";
import type { Investimento, Movimentacao } from "../account/types";
import { somar, subtrair } from "../shared/money";

// Series dos graficos de linha (RF21). Tudo aqui e funcao pura: recebe as listas e a data de
// hoje, devolve numeros por mes. O desenho (coordenadas e curva) fica em chart-geometry.ts.

/** Periodos que a pessoa pode escolher, em meses. */
export const JANELAS = [3, 6, 12] as const;
export type Janela = (typeof JANELAS)[number];

export type MesDoGrafico = {
  ano: number;
  /** 1 a 12 */
  mes: number;
  /** "AAAA-MM" */
  chave: string;
};

function chaveDoMes(ano: number, mes: number): string {
  return `${ano}-${String(mes).padStart(2, "0")}`;
}

/**
 * Os ultimos `quantidade` meses, do mais antigo ao mes de `hoje` (inclusive).
 * `hoje` vazio (servidor, antes de saber a data) devolve lista vazia.
 */
export function janelaDeMeses(hoje: string, quantidade: number): MesDoGrafico[] {
  const [ano, mes] = hoje.split("-").map(Number);
  if (!Number.isInteger(ano) || !Number.isInteger(mes) || quantidade < 1) return [];
  const meses: MesDoGrafico[] = [];
  for (let atras = quantidade - 1; atras >= 0; atras--) {
    // Indice corrido de meses: evita laco para atravessar a virada do ano.
    const corrido = ano * 12 + (mes - 1) - atras;
    const a = Math.floor(corrido / 12);
    const m = (corrido % 12) + 1;
    meses.push({ ano: a, mes: m, chave: chaveDoMes(a, m) });
  }
  return meses;
}

export type PontoDeReceitaEDespesa = MesDoGrafico & { receitas: number; despesas: number };

/**
 * Receitas e despesas de cada mes da janela. Usa a mesma regra dos totais (RN12): parcela com
 * data futura ainda nao conta. Investimentos nunca entram aqui (RN07).
 */
export function receitasEDespesasPorMes(
  movimentacoes: readonly Movimentacao[],
  meses: readonly MesDoGrafico[],
  hoje: string,
): PontoDeReceitaEDespesa[] {
  const validas = movimentacoes.filter((m) => contaNosTotais(m, hoje));
  return meses.map((mes) => {
    const doMes = validas.filter((m) => m.data.startsWith(mes.chave));
    return {
      ...mes,
      receitas: somar(...doMes.filter((m) => m.tipo === "receita").map((m) => m.valor)),
      despesas: somar(...doMes.filter((m) => m.tipo === "despesa").map((m) => m.valor)),
    };
  });
}

export type PontoDoInvestido = MesDoGrafico & {
  /** Total investido (aportes - resgates) ate o fim do mes. */
  investido: number;
};

function sinal(i: Investimento): number {
  return i.operacao === "aporte" ? i.valor : -i.valor;
}

/** Total investido acumulado ate o fim de `chave` ("AAAA-MM"). */
function investidoAte(investimentos: readonly Investimento[], chave: string): number {
  // "AAAA-MM-31" e maior ou igual a qualquer data valida do mes, na ordem de texto.
  const limite = `${chave}-31`;
  return somar(...investimentos.filter((i) => i.data <= limite).map(sinal));
}

/** Evolucao do total investido (RN08), mes a mes: cada ponto soma tudo o que veio ate ali. */
export function investidoPorMes(
  investimentos: readonly Investimento[],
  meses: readonly MesDoGrafico[],
): PontoDoInvestido[] {
  return meses.map((mes) => ({ ...mes, investido: investidoAte(investimentos, mes.chave) }));
}

/** Quanto o investido mudou na janela: fim do ultimo mes menos o fim do mes anterior ao primeiro. */
export function variacaoDoInvestido(
  investimentos: readonly Investimento[],
  meses: readonly MesDoGrafico[],
): number {
  if (meses.length === 0) return 0;
  const primeiro = meses[0];
  const anterior = chaveDoMes(primeiro.mes === 1 ? primeiro.ano - 1 : primeiro.ano, primeiro.mes === 1 ? 12 : primeiro.mes - 1);
  const ultimo = meses[meses.length - 1];
  return subtrair(investidoAte(investimentos, ultimo.chave), investidoAte(investimentos, anterior));
}

export type TotaisDoPeriodo = { receitas: number; despesas: number; sobra: number };

/** Soma da janela: o que entrou, o que saiu e o que sobrou. */
export function totaisDoPeriodo(pontos: readonly PontoDeReceitaEDespesa[]): TotaisDoPeriodo {
  const receitas = somar(...pontos.map((p) => p.receitas));
  const despesas = somar(...pontos.map((p) => p.despesas));
  return { receitas, despesas, sobra: subtrair(receitas, despesas) };
}

/** Ha algo para desenhar? Falso quando todos os valores sao zero (mostra o estado vazio). */
export function temDados(valores: readonly number[]): boolean {
  return valores.some((v) => v !== 0);
}
