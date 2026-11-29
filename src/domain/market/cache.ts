import { INDICADORES_DE_MERCADO, type DadosDeMercado, type IndicadorDeMercado } from "./types";

/** RN14: os dados de mercado valem por 1 hora. */
export const VALIDADE_DO_CACHE_MS = 60 * 60 * 1000;

/**
 * O cache ainda vale? So se foi gravado ha menos de 1 h. Relogio que voltou no tempo
 * (gravado "no futuro") nao vale: melhor buscar de novo do que confiar.
 */
export function cacheEstaFresco(em: number, agora: number): boolean {
  const idade = agora - em;
  return idade >= 0 && idade < VALIDADE_DO_CACHE_MS;
}

/** Indicadores que ainda nao tem valor nenhum. */
export function indicadoresFaltando(dados: DadosDeMercado): IndicadorDeMercado[] {
  return INDICADORES_DE_MERCADO.filter((indicador) => dados[indicador] === undefined);
}

/** Valores novos por cima dos antigos; o que nao veio agora continua com o ultimo valor guardado. */
export function mesclarDados(antigos: DadosDeMercado, novos: DadosDeMercado): DadosDeMercado {
  return { ...antigos, ...novos };
}
