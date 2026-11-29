import type { CategoriaDeInvestimento, CorDoCartao, TipoMovimentacao } from "./types";

/** Categorias de investimento do PRD (RF12). */
export const CATEGORIAS_DE_INVESTIMENTO: readonly CategoriaDeInvestimento[] = [
  "Reserva de emergência",
  "Renda fixa",
  "Renda variável",
  "Fundos",
  "Outros",
];

export function categoriaDeInvestimentoValida(categoria: string): categoria is CategoriaDeInvestimento {
  return (CATEGORIAS_DE_INVESTIMENTO as readonly string[]).includes(categoria);
}

export const CORES_DO_CARTAO: readonly CorDoCartao[] = [
  "roxo",
  "laranja",
  "verde",
  "azul",
  "vermelho",
  "grafite",
];

/** RN03: a lista de categorias depende do tipo. */
export const CATEGORIAS: Record<TipoMovimentacao, readonly string[]> = {
  receita: ["Salário", "Freelance", "Mesada", "Outros"],
  despesa: ["Alimentação", "Transporte", "Moradia", "Educação", "Lazer", "Saúde", "Outros"],
};

export function categoriasDoTipo(tipo: TipoMovimentacao): readonly string[] {
  return CATEGORIAS[tipo];
}

export function categoriaValida(tipo: TipoMovimentacao, categoria: string): boolean {
  return CATEGORIAS[tipo].includes(categoria);
}

/** Primeira categoria do tipo; usada ao trocar o tipo para nunca ficar com uma categoria invalida. */
export function categoriaPadrao(tipo: TipoMovimentacao): string {
  return CATEGORIAS[tipo][0];
}
