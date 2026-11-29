// Todo texto da tela Investimentos. O tom segue o PRD secao 8: diz o que fazer, sem culpar.

export const resumo = {
  rotulo: "Resumo dos investimentos",
  investido: "Total investido",
  /** RN07: lembra que investir nao e gastar. */
  apoio: "aportes − resgates · não entra no saldo disponível",
  aportes: "Aportes",
  resgates: "Resgates",
} as const;

/** Indices que um investimento pode acompanhar (chave = IndiceDeReferencia). */
export const indices = { selic: "Selic", cdi: "CDI" } as const;

export const lista = {
  titulo: "Aportes e resgates",
  rotulo: "Lista de aportes e resgates",
  colunas: { investimento: "Investimento", categoria: "Categoria", data: "Data", valor: "Valor" },
  aporte: "Aporte",
  resgate: "Resgate",
  /** "100% do CDI" / "100% da Selic": o que o investimento acompanha. */
  indice: {
    selic: (pct: number) => `${pct}% da Selic`,
    cdi: (pct: number) => `${pct}% do CDI`,
  },
  vazio: {
    titulo: "Nenhum investimento ainda.",
    dica: "Registre um aporte para acompanhar quanto você já guardou.",
  },
} as const;

export const formulario = {
  titulo: "Novo aporte ou resgate",
  /** Botao flutuante no celular. */
  abrirNoCelular: "Novo",
  fechar: "Fechar",
  operacaoLegenda: "Operação",
  aporte: "Aporte",
  resgate: "Resgate",
  nome: "Nome do investimento",
  nomeExemplo: "Ex.: Tesouro Selic",
  categoria: "Categoria",
  valor: "Valor (R$)",
  valorExemplo: "0,00",
  data: "Data",
  indice: "Rende como",
  naoAcompanhar: "Não acompanhar",
  percentual: "% do índice",
  percentualExemplo: "100",
  enviar: { aporte: "Registrar aporte", resgate: "Registrar resgate" },
  sucesso: { aporte: "Aporte registrado.", resgate: "Resgate registrado." },
} as const;

/** Mensagem do RN08, com o quanto ainda pode ser resgatado ("R$ 220,00"). */
export const resgateAcima = (investido: string) =>
  `Você só tem ${investido} investido aqui. Informe um valor até esse total.`;

// Chaves = codigos de erro de src/domain/account/types.ts (CodigoDeErroDeInvestimento). O formulario
// indexa este objeto com esse tipo, entao o TypeScript acusa se faltar uma mensagem. O resgate
// acima do investido tem mensagem propria (`resgateAcima`), porque precisa mostrar o valor.
export const errosDoFormulario = {
  "nome-vazio": "Informe o nome do investimento, por exemplo \"Tesouro Selic\".",
  "categoria-invalida": "Escolha uma categoria da lista.",
  "valor-invalido": "Informe um valor maior que zero.",
  "data-ausente": "Escolha a data da operação.",
  "data-invalida": "Escolha uma data que exista no calendário.",
  "percentual-invalido": "Informe um percentual entre 1 e 1000, por exemplo 100.",
} as const;
