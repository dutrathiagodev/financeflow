// Dinheiro em reais com no maximo 2 casas. O arredondamento a centavos acontece so aqui,
// nunca na UI (clean-architecture.md, regras de qualidade).
import { falha, ok, type Result } from "./result";

/** Arredonda a centavos, sem o erro de ponto flutuante (1.005 -> 1.01). */
export function arredondar(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Valor em centavos inteiros, com o mesmo criterio de `arredondar` (1.005 -> 101). */
function emCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100);
}

/** Soma em centavos inteiros para nao acumular erro (0,1 + 0,2 = 0,3). */
export function somar(...valores: number[]): number {
  const centavos = valores.reduce((total, v) => total + emCentavos(v), 0);
  return centavos / 100;
}

/** Subtrai em centavos inteiros (a - b), pelo mesmo motivo de `somar`. */
export function subtrair(a: number, b: number): number {
  return (emCentavos(a) - emCentavos(b)) / 100;
}

export type ErroDeDivisao = "valor-invalido" | "parcelas-invalidas";

/** RF18: de 1x a 12x. */
export const MAX_PARCELAS = 12;

/**
 * RN12: divide o valor em N parcelas sem perder centavos.
 * A ultima parcela ajusta os centavos (PRD, card FF-0032), entao a soma e sempre o total
 * (R$ 100,00 / 3 = 33,33 + 33,33 + 33,34).
 */
export function dividirEmParcelas(total: number, quantidade: number): Result<number[], ErroDeDivisao> {
  if (!Number.isFinite(total) || total <= 0) return falha("valor-invalido");
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > MAX_PARCELAS) {
    return falha("parcelas-invalidas");
  }
  const centavos = emCentavos(total);
  const base = Math.floor(centavos / quantidade);
  const ultima = centavos - base * (quantidade - 1);
  const parcelas = Array.from({ length: quantidade }, (_, i) => (i === quantidade - 1 ? ultima : base) / 100);
  return ok(parcelas);
}

/**
 * Le um valor digitado em pt-BR ("12,50", "1.234,56", "R$ 10") ou com ponto decimal ("12.5").
 * Devolve null quando nao e um numero.
 */
export function lerValor(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, "");
  if (limpo === "") return null;
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return null;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? arredondar(numero) : null;
}
