// Todo texto do quadro "Como estao seus investimentos" (RF23). O valor e sempre uma estimativa (RN13).

export const rendimento = {
  titulo: "Como estão seus investimentos",
  /** Etiqueta ao lado do titulo: o numero nunca e apresentado como valor real. */
  estimativa: "estimativa",
  rotulo: "Rendimento estimado de cada investimento",
  colunas: {
    investimento: "Investimento",
    investido: "Investido",
    estimado: "Valor estimado",
    rendimento: "Rendimento",
  },
  total: "Total",
  semIndice: "sem índice",
  /** "100% do CDI" / "100% da Selic" */
  indice: {
    selic: (pct: number) => `${pct}% da Selic`,
    cdi: (pct: number) => `${pct}% do CDI`,
  },
  semValor: "—",
  vazio: {
    titulo: "Nenhum investimento ainda.",
    dica: "Registre um aporte para acompanhar o rendimento.",
  },
  /** Aviso sobre as limitacoes do calculo: sempre visivel embaixo do quadro. */
  aviso:
    "Cálculo estimado: juros compostos sobre a taxa atual do índice desde cada aporte, sem imposto nem taxas. O valor real no seu banco ou corretora pode ser diferente.",
  /** Soma ao aviso quando algum indice ainda esta sem taxa. */
  avisoSemTaxa: "Carregue o mercado para ver o rendimento.",
} as const;
