import type { LinhaAnual, PlanilhaAnual } from "@/domain/account/annual-sheet";

type Estilo = "anterior" | "receita" | "despesa" | "subtotal" | "sobra" | "fim" | "investimento";
export type LinhaExibida = { secao: string } | { dados: LinhaAnual; estilo: Estilo };

export function linhasDaPlanilha(p: PlanilhaAnual): LinhaExibida[] {
  return [
    { dados: p.anterior, estilo: "anterior" },
    { secao: "Receitas" }, ...p.receitas.linhas.map(dados => ({ dados, estilo: "receita" as const })),
    { dados: p.receitas.subtotal, estilo: "subtotal" },
    { secao: "Despesas" }, ...p.despesas.linhas.map(dados => ({ dados, estilo: "despesa" as const })),
    { dados: p.despesas.subtotal, estilo: "subtotal" },
    { dados: p.sobra, estilo: "sobra" }, { dados: p.fim, estilo: "fim" },
    { secao: "Investimento" }, { dados: p.investimento, estilo: "investimento" },
  ];
}
