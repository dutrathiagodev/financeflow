import { ehDataIso } from "../shared/dates";
import { falha, ok, type Result } from "../shared/result";
import type { CacheDeMercado, Cotacao, DadosDeMercado, Taxa } from "./types";

// Validacao na borda (RN14): tudo que vem da API ou do localStorage e desconhecido ate passar
// por aqui. Nada lanca excecao: resposta ruim vira `falha` ou simplesmente nao entra nos dados.

export type ErroDeResposta = "resposta-invalida";

const TAXA_MINIMA = -100;
const TAXA_MAXIMA = 1000;
const VARIACAO_MAXIMA = 1000;

const eObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Aceita numero finito ou texto numerico com ponto ("13.75"). Qualquer outra coisa vira null. */
export function lerNumeroExterno(valor: unknown): number | null {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : null;
  if (typeof valor !== "string") return null;
  const texto = valor.trim();
  if (!/^-?\d+(\.\d+)?$/.test(texto)) return null;
  const numero = Number(texto);
  return Number.isFinite(numero) ? numero : null;
}

/** "26/11/2026" -> "2026-11-26". Data fora do formato ou que nao existe vira null. */
export function lerDataDoBanco(texto: unknown): string | null {
  if (typeof texto !== "string") return null;
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const iso = `${partes[3]}-${partes[2]}-${partes[1]}`;
  return ehDataIso(iso) ? iso : null;
}

function taxaValida(valor: unknown): valor is Taxa {
  if (!eObjeto(valor)) return false;
  const { valor: numero, data } = valor;
  return (
    typeof numero === "number" &&
    Number.isFinite(numero) &&
    numero >= TAXA_MINIMA &&
    numero <= TAXA_MAXIMA &&
    (data === null || (typeof data === "string" && ehDataIso(data)))
  );
}

function cotacaoValida(valor: unknown): valor is Cotacao {
  if (!eObjeto(valor)) return false;
  const { valor: numero, variacao } = valor;
  return (
    typeof numero === "number" &&
    Number.isFinite(numero) &&
    numero > 0 &&
    (variacao === null ||
      (typeof variacao === "number" && Number.isFinite(variacao) && Math.abs(variacao) <= VARIACAO_MAXIMA))
  );
}

/**
 * Resposta de uma serie do Banco Central: `[{"data":"26/11/2026","valor":"13.65"}]`.
 * Exige uma lista com ao menos um item e um valor numerico dentro de uma faixa razoavel.
 */
export function lerSerieDoBanco(json: unknown): Result<Taxa, ErroDeResposta> {
  if (!Array.isArray(json) || json.length === 0) return falha("resposta-invalida");
  const item: unknown = json[json.length - 1];
  if (!eObjeto(item)) return falha("resposta-invalida");
  const valor = lerNumeroExterno(item.valor);
  if (valor === null || valor < TAXA_MINIMA || valor > TAXA_MAXIMA) return falha("resposta-invalida");
  return ok({ valor, data: lerDataDoBanco(item.data) });
}

function lerCotacao(item: unknown): Cotacao | null {
  if (!eObjeto(item)) return null;
  const valor = lerNumeroExterno(item.bid);
  if (valor === null || valor <= 0) return null;
  const variacao = lerNumeroExterno(item.pctChange);
  return { valor, variacao: variacao !== null && Math.abs(variacao) <= VARIACAO_MAXIMA ? variacao : null };
}

/**
 * Resposta da AwesomeAPI: `{"USDBRL":{"bid":"5.55","pctChange":"-1.6",...},...}`.
 * Devolve so as moedas validas; as invalidas ficam de fora (o resto continua valendo).
 */
export function lerCotacoes(json: unknown): Pick<DadosDeMercado, "usd" | "eur" | "btc"> {
  if (!eObjeto(json)) return {};
  const dados: Pick<DadosDeMercado, "usd" | "eur" | "btc"> = {};
  const usd = lerCotacao(json.USDBRL);
  const eur = lerCotacao(json.EURBRL);
  const btc = lerCotacao(json.BTCBRL);
  if (usd) dados.usd = usd;
  if (eur) dados.eur = eur;
  if (btc) dados.btc = btc;
  return dados;
}

/**
 * Le o texto guardado no localStorage. Texto vazio, JSON quebrado, formato antigo ou campo
 * invalido nao quebram nada: o campo ruim e descartado, e sem nenhum dado valido volta null.
 */
export function lerCacheDeMercado(texto: string | null): CacheDeMercado | null {
  if (texto === null) return null;
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return null;
  }
  if (!eObjeto(bruto) || !eObjeto(bruto.dados)) return null;
  const em = bruto.em;
  if (typeof em !== "number" || !Number.isFinite(em) || em <= 0) return null;

  const dados: DadosDeMercado = {};
  for (const chave of ["selic", "cdi", "ipca"] as const) {
    const valor = bruto.dados[chave];
    const taxa = eObjeto(valor) && "v" in valor && !("valor" in valor)
      ? { valor: valor.v, data: lerDataDoBanco(valor.data) } : valor;
    if (taxaValida(taxa)) dados[chave] = taxa;
  }
  for (const chave of ["usd", "eur", "btc"] as const) {
    const valor = bruto.dados[chave];
    const cotacao = eObjeto(valor) && "v" in valor && !("valor" in valor)
      ? { valor: valor.v, variacao: valor.var ?? null } : valor;
    if (cotacaoValida(cotacao)) dados[chave] = cotacao;
  }
  return Object.keys(dados).length === 0 ? null : { dados, em };
}
