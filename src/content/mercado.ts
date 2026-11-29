// Todo texto do painel "Mercado agora" (RF22). O tom segue o PRD secao 8: diz o que fazer, sem culpar.

export const mercado = {
  titulo: "Mercado agora",
  atualizar: "Atualizar",
  atualizando: "Atualizando…",
  /** "Atualizado em 28/11 22:54" */
  atualizadoEm: (quando: string) => `Atualizado em ${quando}`,
  /** Valor que ainda nao chegou. */
  semValor: "—",
  hoje: "hoje",
  indicadores: {
    selic: { rotulo: "Selic (meta)", apoio: "ao ano" },
    cdi: { rotulo: "CDI", apoio: "ao ano" },
    ipca: { rotulo: "IPCA", apoio: "em 12 meses" },
    usd: { rotulo: "Dólar", apoio: "" },
    eur: { rotulo: "Euro", apoio: "" },
    btc: { rotulo: "Bitcoin", apoio: "" },
  },
  /** RN14: o painel nunca trava o app; so avisa o que aconteceu. */
  avisos: {
    parcial: "Alguns indicadores não carregaram. Mostrando o que foi possível.",
    semInternetComValores: (quando: string) =>
      `Sem internet. Mostrando os últimos valores guardados, de ${quando}.`,
    semInternet: "Sem internet. Conecte-se e toque em Atualizar para ver o mercado.",
    erroComValores: (quando: string) =>
      `Não foi possível atualizar agora. Mostrando os últimos valores guardados, de ${quando}.`,
    erro: "Não foi possível carregar o mercado. Toque em Atualizar para tentar de novo.",
  },
  fonte: "Fontes: Banco Central (Selic, CDI e IPCA) e AwesomeAPI (dólar, euro e bitcoin).",
} as const;
