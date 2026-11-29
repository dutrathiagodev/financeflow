// Geometria dos graficos de linha: onde cada ponto cai e qual o caminho da curva suave.
// Pura: recebe numeros e o tamanho da area, devolve numeros e texto de caminho SVG.

export type Ponto = readonly [x: number, y: number];

/** Arredonda o teto da escala para 1, 2, 2,5, 5 ou 10 vezes uma potencia de dez. Sem valor, 100. */
export function escalaAgradavel(maximo: number): number {
  if (!(maximo > 0)) return 100;
  const potencia = 10 ** Math.floor(Math.log10(maximo));
  const f = maximo / potencia;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * potencia;
}

const n2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Caminho SVG de uma curva suave que passa por todos os pontos, sem "estourar": entre dois
 * pontos ela nunca sobe acima do maior nem desce abaixo do menor (interpolacao monotona).
 * Um ponto so vira apenas o "M" inicial.
 */
export function curvaSuave(pontos: readonly Ponto[]): string {
  const n = pontos.length;
  if (n === 0) return "";
  if (n === 1) return `M${n2(pontos[0][0])},${n2(pontos[0][1])}`;

  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pontos[i + 1][0] - pontos[i][0];
    m[i] = (pontos[i + 1][1] - pontos[i][1]) / dx[i];
  }
  const t: number[] = [];
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const q = a * a + b * b;
    if (q > 9) {
      const k = 3 / Math.sqrt(q);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }

  let d = `M${n2(pontos[0][0])},${n2(pontos[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d +=
      ` C${n2(pontos[i][0] + h)},${n2(pontos[i][1] + t[i] * h)}` +
      ` ${n2(pontos[i + 1][0] - h)},${n2(pontos[i + 1][1] - t[i + 1] * h)}` +
      ` ${n2(pontos[i + 1][0])},${n2(pontos[i + 1][1])}`;
  }
  return d;
}

export type MargensDoGrafico = { esquerda: number; direita: number; topo: number; base: number };

export type LinhaDaGrade = { y: number; valor: number };

export type SerieDesenhada = {
  pontos: Ponto[];
  /** Caminho da linha suave. */
  linha: string;
  /** Caminho da area sob a linha (para o degrade); vazio com menos de 2 pontos. */
  area: string;
};

export type GeometriaDoGrafico = {
  largura: number;
  altura: number;
  margens: MargensDoGrafico;
  /** Posicao horizontal de cada mes. */
  xs: number[];
  /** Valor do topo da escala. */
  teto: number;
  /** 5 linhas horizontais, de zero ao teto. */
  grade: LinhaDaGrade[];
  /** Linha de base (valor zero), em y. */
  yBase: number;
  series: SerieDesenhada[];
  /** Mostra o rotulo do mes `i` quando (ultimo - i) e multiplo disto; o ultimo sempre aparece. */
  passoDosRotulos: number;
};

export const MARGENS_PADRAO: MargensDoGrafico = { esquerda: 64, direita: 24, topo: 16, base: 34 };

/** Largura minima que um rotulo de mes precisa para nao encostar no vizinho. */
const ESPACO_POR_ROTULO = 44;

/**
 * Monta o desenho: `valores[s][i]` e o valor da serie `s` no mes `i`.
 * Valores negativos nao sao esperados (receitas, despesas e investido nunca sao negativos).
 */
export function montarGrafico(
  valores: readonly (readonly number[])[],
  largura: number,
  altura: number,
  margens: MargensDoGrafico = MARGENS_PADRAO,
): GeometriaDoGrafico {
  const meses = valores[0]?.length ?? 0;
  const maior = Math.max(0, ...valores.flat());
  const teto = escalaAgradavel(maior);

  const larguraUtil = largura - margens.esquerda - margens.direita;
  const alturaUtil = altura - margens.topo - margens.base;
  const xDe = (i: number) =>
    meses <= 1 ? margens.esquerda + larguraUtil / 2 : margens.esquerda + (larguraUtil * i) / (meses - 1);
  const yDe = (v: number) => margens.topo + alturaUtil * (1 - v / teto);

  const xs = Array.from({ length: meses }, (_, i) => xDe(i));
  const yBase = yDe(0);
  const series = valores.map<SerieDesenhada>((serie) => {
    const pontos = serie.map<Ponto>((v, i) => [xs[i], yDe(v)]);
    const linha = curvaSuave(pontos);
    const area =
      pontos.length > 1
        ? `${linha} L${n2(xs[meses - 1])},${n2(yBase)} L${n2(xs[0])},${n2(yBase)} Z`
        : "";
    return { pontos, linha, area };
  });

  const espaco = meses > 1 ? larguraUtil / (meses - 1) : larguraUtil;
  return {
    largura,
    altura,
    margens,
    xs,
    teto,
    grade: Array.from({ length: 5 }, (_, k) => ({ y: yDe((teto * k) / 4), valor: (teto * k) / 4 })),
    yBase,
    series,
    passoDosRotulos: Math.max(1, Math.ceil(ESPACO_POR_ROTULO / Math.max(espaco, 1))),
  };
}

/** Indice do mes cujo x esta mais perto de `x`. Lista vazia devolve -1. */
export function indiceMaisProximo(xs: readonly number[], x: number): number {
  let melhor = -1;
  let menor = Infinity;
  xs.forEach((v, i) => {
    const distancia = Math.abs(v - x);
    if (distancia < menor) {
      menor = distancia;
      melhor = i;
    }
  });
  return melhor;
}
