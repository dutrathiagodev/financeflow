// Indicadores do painel "Mercado agora" (RF22). Dados publicos de fora do app: so entram
// no sistema depois de passar pelas funcoes de validacao de ./parse.ts.

export const INDICADORES_DE_MERCADO = ["selic", "cdi", "ipca", "usd", "eur", "btc"] as const;

export type IndicadorDeMercado = (typeof INDICADORES_DE_MERCADO)[number];

/** Taxa em % (Selic meta, CDI, IPCA 12 meses), do Banco Central. */
export type Taxa = {
  valor: number;
  /** Data da leitura ("2026-11-26"), ou null quando a fonte nao mandou uma data valida. */
  data: string | null;
};

/** Cotacao em reais (dolar, euro, bitcoin), da AwesomeAPI. */
export type Cotacao = {
  valor: number;
  /** Variacao do dia em %, ou null quando a fonte nao mandou. */
  variacao: number | null;
};

/** Cada indicador e opcional: o que nao carregou simplesmente nao aparece. */
export type DadosDeMercado = {
  selic?: Taxa;
  cdi?: Taxa;
  ipca?: Taxa;
  usd?: Cotacao;
  eur?: Cotacao;
  btc?: Cotacao;
};

/** O que fica guardado no navegador: os dados e quando foram buscados (ms desde 1970). */
export type CacheDeMercado = {
  dados: DadosDeMercado;
  em: number;
};
