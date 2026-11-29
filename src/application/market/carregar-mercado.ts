import type { DependenciasDoMercado, RespostaDeMercado } from "@/application/ports/market-repository";
import { cacheEstaFresco, indicadoresFaltando, mesclarDados } from "@/domain/market/cache";
import type { DadosDeMercado, IndicadorDeMercado } from "@/domain/market/types";

/**
 * Como o painel esta:
 * - atualizado: dados dentro de 1 h (do cache ou recem buscados). `faltando` avisa o que nao veio.
 * - sem-internet: sem rede; mostra o ultimo valor guardado, se houver.
 * - erro: com rede, mas as APIs falharam; mostra o ultimo valor guardado, se houver.
 */
export type SituacaoDoMercado = "atualizado" | "sem-internet" | "erro";

export type EstadoDoMercado = {
  situacao: SituacaoDoMercado;
  dados: DadosDeMercado;
  /** Quando os dados foram buscados (ms), ou null se nunca houve. */
  em: number | null;
  faltando: IndicadorDeMercado[];
};

/** O que ja esta guardado, para mostrar na hora enquanto a busca acontece. Null se nao ha nada. */
export function mercadoGuardado({ cache, agora }: DependenciasDoMercado): EstadoDoMercado | null {
  const guardado = cache.ler();
  if (!guardado) return null;
  return {
    situacao: cacheEstaFresco(guardado.em, agora()) ? "atualizado" : "erro",
    dados: guardado.dados,
    em: guardado.em,
    faltando: indicadoresFaltando(guardado.dados),
  };
}

async function buscarSemFalhar(deps: DependenciasDoMercado): Promise<RespostaDeMercado> {
  try {
    return await deps.repositorio.buscar();
  } catch {
    // O contrato diz que nao lanca, mas o app nunca pode travar por causa de mercado (RN14).
    return { dados: {}, semRede: false };
  }
}

/**
 * Caso de uso do painel "Mercado agora" (RF22, RN14).
 * - Cache com menos de 1 h e sem `forcar`: devolve o cache e nao chama a API.
 * - Sem internet: nem tenta; devolve o ultimo valor guardado.
 * - Busca: o que chegou entra por cima do guardado; o que falhou mantem o ultimo valor.
 * - Tudo falhou: devolve o ultimo valor guardado com aviso. Nunca lanca.
 */
export async function carregarMercado(
  deps: DependenciasDoMercado,
  forcar = false,
): Promise<EstadoDoMercado> {
  const guardado = deps.cache.ler();
  const guardadoDados = guardado?.dados ?? {};
  const guardadoEm = guardado?.em ?? null;

  if (!forcar && guardado && cacheEstaFresco(guardado.em, deps.agora())) {
    return { situacao: "atualizado", dados: guardadoDados, em: guardado.em, faltando: indicadoresFaltando(guardadoDados) };
  }

  const semConexao = (situacao: "sem-internet" | "erro"): EstadoDoMercado => ({
    situacao,
    dados: guardadoDados,
    em: guardadoEm,
    faltando: indicadoresFaltando(guardadoDados),
  });

  if (!deps.online()) return semConexao("sem-internet");

  const resposta = await buscarSemFalhar(deps);
  if (Object.keys(resposta.dados).length === 0) {
    return semConexao(resposta.semRede ? "sem-internet" : "erro");
  }

  const dados = mesclarDados(guardadoDados, resposta.dados);
  const em = deps.agora();
  deps.cache.guardar({ dados, em });
  return { situacao: "atualizado", dados, em, faltando: indicadoresFaltando(resposta.dados) };
}
