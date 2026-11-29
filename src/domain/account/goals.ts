import { arredondar, lerValor, somar, subtrair } from "../shared/money";
import { falha, ok, type Result } from "../shared/result";
import { CATEGORIAS_DE_INVESTIMENTO, categoriaDeInvestimentoValida } from "./categories";
import { totaisDoPortfolio } from "./portfolio";
import type {
  CategoriaDeInvestimento,
  DivisaoPorCategoria,
  ErrosDoFormularioDeMeta,
  Investimento,
  Meta,
  ProgressoDaMeta,
  RascunhoMeta,
} from "./types";

// Meta e divisao so leem a lista de investimentos: nada aqui toca nas movimentacoes, entao o
// saldo do topo de Lancamentos nunca muda por causa delas (RN07, RN09).

/** RF14: quanto esta investido em cada categoria (aportes - resgates), sem as categorias zeradas. */
export function investidoPorCategoria(lista: readonly Investimento[]): Map<CategoriaDeInvestimento, number> {
  const mapa = new Map<CategoriaDeInvestimento, number>();
  for (const categoria of CATEGORIAS_DE_INVESTIMENTO) {
    const valor = totaisDoPortfolio(lista.filter((i) => i.categoria === categoria)).investido;
    if (valor > 0) mapa.set(categoria, valor);
  }
  return mapa;
}

/**
 * RF14: divisao por categoria com valor e %, da maior para a menor fatia. A fatia e o valor da
 * categoria sobre a soma das categorias; as fatias podem somar 99 ou 101 por causa do arredondamento.
 */
export function divisaoPorCategoria(lista: readonly Investimento[]): DivisaoPorCategoria[] {
  const porCategoria = investidoPorCategoria(lista);
  const total = somar(...porCategoria.values());
  return [...porCategoria]
    .map(([categoria, valor]) => ({ categoria, valor, pct: Math.round((valor / total) * 100) }))
    .sort((a, b) => b.valor - a.valor);
}

/** RN09: investido / meta, em porcentagem inteira, limitada a 100. Meta zerada vale 0. */
export function percentualDaMeta(investido: number, meta: number): number {
  if (!(meta > 0) || !(investido > 0)) return 0;
  return Math.min(100, Math.round((investido / meta) * 100));
}

/** Progresso de cada meta, na ordem das categorias do PRD. Sem metas, devolve lista vazia. */
export function progressoDasMetas(
  lista: readonly Investimento[],
  metas: readonly Meta[],
): ProgressoDaMeta[] {
  const porCategoria = investidoPorCategoria(lista);
  return CATEGORIAS_DE_INVESTIMENTO.flatMap((categoria) => {
    const meta = metas.find((m) => m.categoria === categoria);
    if (!meta) return [];
    const investido = porCategoria.get(categoria) ?? 0;
    return [
      {
        categoria,
        investido,
        meta: meta.valor,
        pct: percentualDaMeta(investido, meta.valor),
        falta: Math.max(0, arredondar(subtrair(meta.valor, investido))),
        atingida: investido >= meta.valor,
      },
    ];
  });
}

/** RN09: categoria da lista e valor maior que zero. */
export function validarMeta(rascunho: RascunhoMeta): Result<Meta, ErrosDoFormularioDeMeta> {
  const erros: ErrosDoFormularioDeMeta = {};
  if (!categoriaDeInvestimentoValida(rascunho.categoria)) erros.categoria = "categoria-invalida";
  const valor = lerValor(rascunho.valor);
  if (valor === null || valor <= 0) erros.valor = "valor-invalido";

  if (!categoriaDeInvestimentoValida(rascunho.categoria) || valor === null || valor <= 0) {
    return falha(erros);
  }
  return ok({ categoria: rascunho.categoria, valor });
}

/** Define ou altera a meta da categoria (uma por categoria). Devolve a lista nova. */
export function definirMeta(
  metas: readonly Meta[],
  rascunho: RascunhoMeta,
): Result<Meta[], ErrosDoFormularioDeMeta> {
  const validada = validarMeta(rascunho);
  if (!validada.ok) return validada;
  return ok([...metas.filter((m) => m.categoria !== validada.valor.categoria), validada.valor]);
}

/** Remove a meta da categoria. Sem meta nessa categoria, devolve a mesma lista. */
export function removerMeta(metas: readonly Meta[], categoria: CategoriaDeInvestimento): Meta[] {
  return metas.filter((m) => m.categoria !== categoria);
}
