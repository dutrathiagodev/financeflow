import { compararDatas, ehDataIso } from "../shared/dates";
import { novoId } from "../shared/id";
import { lerValor, somar, subtrair } from "../shared/money";
import { falha, ok, type Result } from "../shared/result";
import { categoriaDeInvestimentoValida } from "./categories";
import { ordenarPorData } from "./operations";
import type {
  ErrosDoFormularioDeInvestimento,
  Investimento,
  RascunhoInvestimento,
} from "./types";

// Aportes e resgates ficam numa lista propria, fora das movimentacoes (RN07): nada aqui entra
// nos totais de receitas e despesas, entao o saldo de Lancamentos nunca muda por causa deles.

export type NovoInvestimento = Omit<Investimento, "id">;

export type TotaisDoPortfolio = {
  aportes: number;
  resgates: number;
  /** RN08: aportes - resgates. */
  investido: number;
};

/** Mesmo investimento mesmo com maiusculas ou espacos diferentes ("Tesouro Selic" = " tesouro selic "). */
function mesmoInvestimento(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** RN08: soma dos aportes menos a soma dos resgates da lista inteira. */
export function totaisDoPortfolio(lista: readonly Investimento[]): TotaisDoPortfolio {
  const aportes = somar(...lista.filter((i) => i.operacao === "aporte").map((i) => i.valor));
  const resgates = somar(...lista.filter((i) => i.operacao === "resgate").map((i) => i.valor));
  return { aportes, resgates, investido: subtrair(aportes, resgates) };
}

/**
 * Quanto esta investido num investimento (aportes - resgates dele), achado pelo nome.
 * Com `categoria`, conta so o que esta naquela categoria: o mesmo nome pode existir em duas.
 * Com `ate` (AAAA-MM-DD), conta so as operacoes ate essa data: nao da para resgatar o que ainda
 * nao tinha sido aportado.
 */
export function investidoEm(
  lista: readonly Investimento[],
  nome: string,
  categoria?: string,
  ate?: string,
): number {
  return totaisDoPortfolio(
    lista.filter(
      (i) =>
        mesmoInvestimento(i.nome, nome) &&
        (categoria === undefined || i.categoria === categoria) &&
        (ate === undefined || compararDatas(i.data, ate) <= 0),
    ),
  ).investido;
}

/** Nomes dos investimentos ja registrados, sem repetir (maiusculas e espacos nao contam). */
export function nomesDosInvestimentos(lista: readonly Investimento[]): string[] {
  const nomes: string[] = [];
  for (const { nome } of lista) {
    if (!nomes.some((existente) => mesmoInvestimento(existente, nome))) nomes.push(nome);
  }
  return nomes;
}

/** Percentual de indice aceito: maior que zero e ate 1000%. Vazio vale 100. */
const PCT_PADRAO = 100;
const PCT_MAXIMO = 1000;

/**
 * RF12 e RF13: nome obrigatorio, categoria da lista, valor maior que zero e data real.
 * RN08: um resgate maior que o investido naquele investimento, naquela categoria, nao passa
 * (erro no campo valor), contando so o que ja tinha sido aportado ate a data do resgate. Assim nenhuma
 * categoria fica negativa e o total bate com a divisao.
 * Funcao pura: devolve o investimento limpo ou um codigo de erro por campo.
 */
export function validarInvestimento(
  rascunho: RascunhoInvestimento,
  lista: readonly Investimento[],
): Result<NovoInvestimento, ErrosDoFormularioDeInvestimento> {
  const erros: ErrosDoFormularioDeInvestimento = {};

  // Se o nome ja existe (mesmo com outras maiusculas), usa a grafia de quem veio primeiro.
  const digitado = rascunho.nome.trim();
  const nome = nomesDosInvestimentos(lista).find((n) => mesmoInvestimento(n, digitado)) ?? digitado;
  if (nome === "") erros.nome = "nome-vazio";

  if (!categoriaDeInvestimentoValida(rascunho.categoria)) erros.categoria = "categoria-invalida";

  const valor = lerValor(rascunho.valor);
  // Data invalida ou vazia ja tem erro proprio abaixo; ai o limite do resgate usa tudo o que existe.
  const ateAData = ehDataIso(rascunho.data) ? rascunho.data : undefined;
  if (valor === null || valor <= 0) erros.valor = "valor-invalido";
  else if (
    rascunho.operacao === "resgate" &&
    nome !== "" &&
    valor > investidoEm(lista, nome, rascunho.categoria, ateAData)
  ) {
    erros.valor = "resgate-acima-do-investido";
  }

  if (rascunho.data.trim() === "") erros.data = "data-ausente";
  else if (!ehDataIso(rascunho.data)) erros.data = "data-invalida";

  const idx = rascunho.idx === "" ? null : rascunho.idx;
  let pct = PCT_PADRAO;
  if (idx !== null && rascunho.pct.trim() !== "") {
    const lido = lerValor(rascunho.pct);
    if (lido === null || lido <= 0 || lido > PCT_MAXIMO) erros.pct = "percentual-invalido";
    else pct = lido;
  }

  if (
    Object.keys(erros).length > 0 ||
    valor === null ||
    !categoriaDeInvestimentoValida(rascunho.categoria)
  ) {
    return falha(erros);
  }

  return ok({
    nome,
    categoria: rascunho.categoria,
    operacao: rascunho.operacao,
    valor,
    data: rascunho.data,
    idx,
    pct,
  });
}

/** Valida e devolve a lista nova, da mais recente para a mais antiga. Nao muda a lista recebida. */
export function registrarInvestimento(
  lista: readonly Investimento[],
  rascunho: RascunhoInvestimento,
  gerarId: () => string = novoId,
): Result<Investimento[], ErrosDoFormularioDeInvestimento> {
  const validado = validarInvestimento(rascunho, lista);
  if (!validado.ok) return validado;
  return ok(ordenarPorData([{ id: gerarId(), ...validado.valor }, ...lista]));
}
