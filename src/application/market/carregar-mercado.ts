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
 * - `aoMostrarGuardado`: chamado antes da busca com o que ja estava guardado, para a tela mostrar
 *   o ultimo valor na hora em vez de ficar vazia. A `situacao` desse estado so vale depois da busca.
 */
export async function carregarMercado(
  deps: DependenciasDoMercado,
  forcar = false,
  aoMostrarGuardado?: (estado: EstadoDoMercado) => void,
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

  if (guardado) aoMostrarGuardado?.(semConexao("erro"));

  if (!deps.online()) return semConexao("sem-internet");

  const resposta = await buscarSemFalhar(deps);
  if (Object.keys(resposta.dados).length === 0) {
    return semConexao(resposta.semRede ? "sem-internet" : "erro");
  }

  const dados = mesclarDados(guardadoDados, resposta.dados);
  const em = deps.agora();
  const faltando = indicadoresFaltando(resposta.dados);
  // Resposta parcial: o que nao veio continua com o valor antigo, entao o cache nao pode passar
  // por novo. Guarda o horario anterior (ou 0) para a proxima abertura buscar de novo.
  const emGuardado = faltando.length === 0 ? em : (guardadoEm ?? 0);
  deps.cache.guardar({ dados, em: emGuardado });
  return { situacao: "atualizado", dados, em, faltando };
}
