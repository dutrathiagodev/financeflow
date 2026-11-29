// Todo texto dos graficos de linha (RF21).

const MESES_CURTOS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"] as const;
const MESES_LONGOS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

export const graficos = {
  periodo: {
    rotulo: "Período",
    /** Texto do botao no computador e o nome acessivel: "6 meses". */
    meses: (n: number) => `${n} meses`,
    /** Texto curto no celular: "6m". */
    curto: (n: number) => `${n}m`,
  },
  mesCurto: (mes: number) => MESES_CURTOS[mes - 1],
  /** "Novembro de 2026" */
  mesCompleto: (mes: number, ano: number) => `${MESES_LONGOS[mes - 1]} de ${ano}`,
  /** Instrucao lida ao focar o grafico com o teclado. */
  dicaDeTeclado: "Use as setas para ver os valores de cada mês, Home e End para ir ao primeiro e ao último.",
  receitasEDespesas: {
    titulo: "Receitas e despesas",
    rotulo: "Gráfico de linhas: receitas e despesas por mês",
    legenda: { receitas: "Receitas", despesas: "Despesas" },
    legendaDaTabela: "Receitas e despesas por mês",
    vazio: {
      titulo: "Ainda não há o que mostrar.",
      dica: "Registre receitas e despesas para ver a evolução mês a mês.",
    },
    resumo: {
      receitas: (n: number) => `Receitas nos ${n} meses`,
      despesas: (n: number) => `Despesas nos ${n} meses`,
      sobra: "Sobra no período",
    },
  },
  investido: {
    titulo: "Evolução do que você investiu",
    rotulo: "Gráfico de linha: total investido por mês",
    legenda: { investido: "Investido" },
    legendaDaTabela: "Total investido ao fim de cada mês",
    vazio: {
      titulo: "Ainda não há o que mostrar.",
      dica: "Registre um aporte para ver o total investido crescer mês a mês.",
    },
    variacao: (n: number) => `Variação nos últimos ${n} meses`,
  },
  tabela: { mes: "Mês" },
} as const;
