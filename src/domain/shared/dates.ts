/** Datas como texto ISO "AAAA-MM-DD" (o que o <input type="date"> entrega e o storage guarda). */

function doisDigitos(n: number): string {
  return String(n).padStart(2, "0");
}

/** Data de hoje no fuso do aparelho. */
export function hoje(agora: Date = new Date()): string {
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}

/** Confere formato e calendario (rejeita 2026-02-31). */
export function ehDataIso(texto: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!m) return false;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
}

/** Mes de uma data, "AAAA-MM". */
export function mesDe(data: string): string {
  return data.slice(0, 7);
}

/** Compara duas datas ISO: negativo se a vem antes, positivo se vem depois, 0 se iguais. */
export function compararDatas(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Dias corridos de `inicio` ate `fim` (datas ISO). Negativo se `fim` vem antes. Usa UTC para o
 * horario de verao nao fazer um dia valer 23 ou 25 horas.
 */
export function diasEntre(inicio: string, fim: string): number {
  const [ai, mi, di] = inicio.split("-").map(Number);
  const [af, mf, df] = fim.split("-").map(Number);
  return Math.round((Date.UTC(af, mf - 1, df) - Date.UTC(ai, mi - 1, di)) / 86_400_000);
}

/** As duas datas caem no mesmo mes e ano? */
export function mesmoMes(a: string, b: string): boolean {
  return mesDe(a) === mesDe(b);
}
