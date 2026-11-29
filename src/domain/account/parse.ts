import { ehDataIso } from "../shared/dates";
import { categoriaValida } from "./categories";
import { ordenarPorData } from "./operations";
import type { Cartao, CorCartao, Investimento, Meta, Movimentacao } from "./types";

function objeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
const texto = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const numero = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const positivo = (v: unknown): v is number => numero(v) && v > 0;
const inteiro = (v: unknown, max: number): v is number => positivo(v) && Number.isInteger(v) && v <= max;
const data = (v: unknown): v is string => typeof v === "string" && ehDataIso(v);

export function decodificar(json: string | null): unknown {
  try { return json === null ? null : JSON.parse(json); }
  catch { return null; }
}

function lista<T>(valor: unknown, ler: (v: unknown) => T | null, chave: (item: T) => string): T[] {
  const vistos = new Set<string>();
  const itens: T[] = [];
  if (!Array.isArray(valor)) return itens;
  for (const entrada of valor) {
    const item = ler(entrada);
    if (item === null || vistos.has(chave(item))) continue;
    vistos.add(chave(item));
    itens.push(item);
  }
  return itens;
}

const cores: readonly CorCartao[] = ["roxo", "laranja", "verde", "azul", "vermelho", "grafite"];
function cartao(v: unknown): Cartao | null {
  if (!objeto(v)) return null;
  const { id, nome, limite, fechamentoDia, vencimentoDia, cor } = v;
  if (!texto(id) || !texto(nome) || !positivo(limite) || !inteiro(fechamentoDia, 31) ||
      !inteiro(vencimentoDia, 31) || !cores.some(c => c === cor)) return null;
  return { id, nome, limite, fechamentoDia, vencimentoDia, cor: cor as CorCartao };
}

function movimentacao(v: unknown): Movimentacao | null {
  if (!objeto(v)) return null;
  const { id, descricao, valor, tipo, categoria, cartaoId, pagamento } = v;
  if (!texto(id) || !texto(descricao) || !positivo(valor) || !data(v.data) ||
      (tipo !== "despesa" && tipo !== "receita") || !texto(categoria) || !categoriaValida(tipo, categoria)) return null;
  if (cartaoId != null && !texto(cartaoId)) return null;
  if (pagamento != null && pagamento !== "avista" && pagamento !== "cartao") return null;
  const noCartao = pagamento === "cartao" || cartaoId != null || v.parcela != null;
  if (noCartao && (tipo === "receita" || pagamento === "avista")) return null;
  const m: Movimentacao = { id, descricao, valor, tipo, categoria, data: v.data };
  if (noCartao) m.pagamento = "cartao";
  else if (pagamento === "avista") m.pagamento = pagamento;
  if (texto(cartaoId)) m.cartaoId = cartaoId;
  if (v.parcela != null) {
    if (!objeto(v.parcela)) return null;
    const { total, grupo } = v.parcela;
    const atual = v.parcela.atual ?? v.parcela.numero;
    if (!inteiro(total, 12) || !inteiro(atual, total) || (grupo != null && !texto(grupo))) return null;
    m.parcela = { atual, total, ...(texto(grupo) ? { grupo } : {}) };
  }
  return m;
}

export const parseCartoes = (v: unknown) => lista(v, cartao, c => c.id);
export const parseMovimentacoes = (v: unknown) => ordenarPorData(lista(v, movimentacao, m => m.id));

export function parseInvestimentos(v: unknown) {
  return lista<Investimento>(v, item => {
    if (!objeto(item)) return null;
    const { id, nome, categoria, operacao, valor, data: dia, idx, pct } = item;
    if (!texto(id) || !texto(nome) || !texto(categoria) || !positivo(valor) || !data(dia) ||
        (operacao !== "aporte" && operacao !== "resgate") ||
        (idx != null && idx !== "selic" && idx !== "cdi") || (pct != null && !positivo(pct))) return null;
    return { id, nome, categoria, operacao, valor, data: dia, idx: idx ?? null, ...(positivo(pct) ? { pct } : {}) };
  }, i => i.id);
}
export function parseMetas(v: unknown) {
  return lista<Meta>(v, m => objeto(m) && texto(m.categoria) && positivo(m.valor)
    ? { categoria: m.categoria, valor: m.valor } : null, m => m.categoria);
}

export const parseTema = (v: unknown) => v === "light" || v === "dark" ? v : null;

export type CacheMercado = { em: number; dados: Record<string, { v: number; data?: string; var?: number }> };
export function parseMercado(v: unknown, agora: number): CacheMercado | null {
  if (!objeto(v) || !numero(v.em) || v.em > agora || agora - v.em >= 3_600_000 || !objeto(v.dados)) return null;
  const dados: CacheMercado["dados"] = {};
  for (const nome of ["selic", "cdi", "ipca", "usd", "eur", "btc"]) {
    const indicador = v.dados[nome];
    if (!objeto(indicador) || !numero(indicador.v)) continue;
    if (indicador.var != null && !numero(indicador.var)) continue;
    if (indicador.data != null && (typeof indicador.data !== "string" ||
        !data(indicador.data.split("/").reverse().join("-")))) continue;
    dados[nome] = { v: indicador.v, ...(texto(indicador.data) ? { data: indicador.data } : {}),
      ...(numero(indicador.var) ? { var: indicador.var } : {}) };
  }
  return Object.keys(dados).length ? { em: v.em, dados } : null;
}
