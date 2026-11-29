import type { IndiceDeReferencia, Investimento } from "../account/types";
import { compararDatas, diasEntre } from "../shared/dates";
import { arredondar, somar, subtrair } from "../shared/money";
import type { DadosDeMercado } from "./types";

// RN13: o rendimento e so uma estimativa. Nao entra no saldo disponivel nem no total investido
// (nada aqui altera as listas recebidas) e a tela sempre o rotula como estimativa.

/** Um investimento (varias linhas de aporte e resgate com o mesmo nome) com o valor estimado de hoje. */
export type RendimentoEstimado = {
  nome: string;
  /** Aportes - resgates, em reais. */
  investido: number;
  /** Valor de hoje com juros compostos. null sem indice ou quando o indice nao tem taxa carregada. */
  estimado: number | null;
  /** estimado - investido. null quando nao ha estimativa ou o investimento nao acompanha indice. */
  rendimento: number | null;
  /** rendimento / investido, em %. null quando nao da para calcular. */
  percentual: number | null;
  /** Indice que o investimento acompanha, ou null (sem indice). */
  idx: IndiceDeReferencia | null;
  /** % do indice (100 = 100% do CDI). */
  pct: number;
  /** Tem indice, mas a taxa dele ainda nao foi carregada: a tela pede para carregar o mercado. */
  semTaxa: boolean;
};

export type TotaisDoRendimento = {
  /** Soma da coluna Investido (todos os investimentos). */
  investido: number;
  /** Soma so dos valores estimados mostrados. null se algum indice esta sem taxa ou nenhum investimento tem indice. */
  estimado: number | null;
  rendimento: number | null;
};

/**
 * Fator de crescimento de juros compostos: (1 + taxa x %do indice) ^ (dias / 365).
 * `taxaAnualPct` e a taxa do indice em % ao ano (13.65 = 13,65% ao ano). Dias negativos valem 0.
 */
export function fatorDeRendimento(taxaAnualPct: number, pctDoIndice: number, dias: number): number {
  const taxaEfetiva = (taxaAnualPct / 100) * (pctDoIndice / 100);
  return Math.pow(1 + taxaEfetiva, Math.max(0, dias) / 365);
}

/** Taxa atual (% ao ano) de um indice, ou null se o mercado ainda nao trouxe. */
export function taxaDoIndice(dados: DadosDeMercado, idx: IndiceDeReferencia): number | null {
  return dados[idx]?.valor ?? null;
}

const mesmoNome = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * RF23: para cada investimento, estima o valor de hoje aplicando juros compostos sobre a taxa
 * atual do indice desde a data de cada aporte (resgate tira o valor corrigido ate a sua data).
 * O indice e o % do primeiro aporte que tiver indice. Aporte de hoje (ou no futuro) vale o proprio
 * valor. Investimentos zerados (tudo resgatado, sem sobra) ficam de fora.
 */
export function estimarRendimentos(
  lista: readonly Investimento[],
  dados: DadosDeMercado,
  hoje: string,
): RendimentoEstimado[] {
  const cronologica = [...lista].sort((a, b) => compararDatas(a.data, b.data));
  const grupos: Investimento[][] = [];
  for (const item of cronologica) {
    const grupo = grupos.find((g) => mesmoNome(g[0].nome, item.nome));
    if (grupo) grupo.push(item);
    else grupos.push([item]);
  }

  return grupos.flatMap((grupo) => {
    const comIndice = grupo.find((i) => i.idx !== null);
    const idx = comIndice?.idx ?? null;
    const pct = comIndice?.pct ?? 100;
    const taxa = idx ? taxaDoIndice(dados, idx) : null;
    const semTaxa = idx !== null && taxa === null;

    const sinal = (i: Investimento) => (i.operacao === "aporte" ? 1 : -1);
    const investido = somar(...grupo.map((i) => sinal(i) * i.valor));
    const corrigido = somar(
      ...grupo.map((i) => {
        const fator = taxa === null ? 1 : fatorDeRendimento(taxa, pct, diasEntre(i.data, hoje));
        return sinal(i) * i.valor * fator;
      }),
    );
    const estimado = arredondar(corrigido);

    if (investido === 0 && estimado === 0) return [];

    const calculavel = idx !== null && !semTaxa;
    const rendimento = calculavel ? subtrair(estimado, investido) : null;
    return [
      {
        nome: grupo[0].nome,
        investido,
        // Sem indice ou sem taxa nao ha estimativa (card FF-0037): o valor nominal fica so em `investido`.
        estimado: calculavel ? estimado : null,
        rendimento,
        percentual: rendimento !== null && investido > 0 ? (rendimento / investido) * 100 : null,
        idx,
        pct,
        semTaxa,
      },
    ];
  });
}

/**
 * Cada total e a soma da propria coluna, so com o que aparece nela: investimentos sem indice nao
 * entram em Valor estimado nem em Rendimento. Se algum indice ainda esta sem taxa, o total
 * estimado nao e confiavel (null).
 */
export function totaisDoRendimento(rendimentos: readonly RendimentoEstimado[]): TotaisDoRendimento {
  const investido = somar(...rendimentos.map((r) => r.investido));
  if (rendimentos.length === 0) return { investido, estimado: 0, rendimento: 0 };
  const comEstimativa = rendimentos.filter((r) => r.estimado !== null && r.rendimento !== null);
  if (rendimentos.some((r) => r.semTaxa) || comEstimativa.length === 0) {
    return { investido, estimado: null, rendimento: null };
  }
  const estimado = somar(...comEstimativa.map((r) => r.estimado ?? 0));
  const rendimento = somar(...comEstimativa.map((r) => r.rendimento ?? 0));
  return { investido, estimado, rendimento };
}
