import { describe, expect, it } from "vitest";
import { curvaSuave, escalaAgradavel, indiceMaisProximo, MARGENS_PADRAO, montarGrafico } from "./chart-geometry";

describe("escalaAgradavel", () => {
  it.each([
    [0, 100],
    [-5, 100],
    [0.7, 1],
    [1, 1],
    [1.5, 2],
    [2.2, 2.5],
    [3, 5],
    [5, 5],
    [5.1, 10],
    [87, 100],
    [1000, 1000],
    [1136.5, 2000],
    [2400, 2500],
    [3000, 5000],
    [7500, 10000],
    [334450, 500000],
  ])("teto para %f e %f", (maximo, esperado) => {
    expect(escalaAgradavel(maximo)).toBe(esperado);
  });

  it("nunca fica abaixo do valor", () => {
    for (let v = 1; v < 200000; v = v * 1.37 + 3) expect(escalaAgradavel(v)).toBeGreaterThanOrEqual(v);
  });
});

describe("curvaSuave", () => {
  it("sem pontos: vazio; com um: so o inicio", () => {
    expect(curvaSuave([])).toBe("");
    expect(curvaSuave([[10, 20]])).toBe("M10,20");
  });

  it("com dois pontos faz uma curva que termina no ultimo", () => {
    const d = curvaSuave([
      [0, 100],
      [50, 20],
    ]);
    expect(d.startsWith("M0,100 C")).toBe(true);
    expect(d.endsWith(" 50,20")).toBe(true);
  });

  it("passa por todos os pontos e tem uma curva por trecho", () => {
    const pontos: [number, number][] = [
      [0, 50],
      [10, 10],
      [20, 80],
      [30, 80],
    ];
    const d = curvaSuave(pontos);
    expect(d.match(/C/g)).toHaveLength(3);
    for (const [x, y] of pontos) expect(d).toContain(`${x},${y}`);
  });

  it("trecho plano continua plano (nao ondula)", () => {
    const d = curvaSuave([
      [0, 40],
      [10, 40],
      [20, 40],
    ]);
    const ys = [...d.matchAll(/,(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
    expect(new Set(ys)).toEqual(new Set([40]));
  });

  it("nao passa do maior nem do menor valor (sem estourar)", () => {
    const d = curvaSuave([
      [0, 100],
      [10, 10],
      [20, 10],
      [30, 100],
    ]);
    const ys = [...d.matchAll(/,(-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(10);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
  });
});

describe("montarGrafico", () => {
  const g = montarGrafico([[0, 500, 1000, 2000]], 720, 250);
  const { esquerda, direita, topo, base } = MARGENS_PADRAO;

  it("espalha os meses da esquerda para a direita, igualmente", () => {
    expect(g.xs[0]).toBe(esquerda);
    expect(g.xs[3]).toBe(720 - direita);
    const passos = g.xs.slice(1).map((x, i) => x - g.xs[i]);
    expect(new Set(passos.map((p) => Math.round(p * 100)))).toHaveLength(1);
  });

  it("o teto cobre o maior valor e a grade tem 5 linhas de zero ao teto", () => {
    expect(g.teto).toBe(2000);
    expect(g.grade.map((l) => l.valor)).toEqual([0, 500, 1000, 1500, 2000]);
    expect(g.grade[0].y).toBe(g.yBase);
    expect(g.grade[4].y).toBe(topo);
    expect(g.yBase).toBe(250 - base);
  });

  it("valor maior fica mais alto (y menor)", () => {
    const ys = g.series[0].pontos.map((p) => p[1]);
    expect(ys).toEqual([...ys].sort((a, b) => b - a));
    expect(ys[3]).toBe(topo);
    expect(ys[0]).toBe(g.yBase);
  });

  it("area fecha na linha de base; com um mes so nao ha area", () => {
    expect(g.series[0].area.endsWith("Z")).toBe(true);
    expect(g.series[0].area).toContain(`${g.yBase}`);
    const um = montarGrafico([[300]], 400, 250);
    expect(um.series[0].area).toBe("");
    expect(um.xs[0]).toBe((MARGENS_PADRAO.esquerda + 400 - MARGENS_PADRAO.direita) / 2);
  });

  it("varias series dividem a mesma escala", () => {
    const duas = montarGrafico(
      [
        [100, 200],
        [50, 4000],
      ],
      720,
      250,
    );
    expect(duas.teto).toBe(5000);
    expect(duas.series).toHaveLength(2);
  });

  it("tudo zero usa a escala minima e nao quebra", () => {
    const zero = montarGrafico([[0, 0, 0]], 720, 250);
    expect(zero.teto).toBe(100);
    expect(zero.series[0].pontos.every((p) => p[1] === zero.yBase)).toBe(true);
  });

  it("rotulos: 3 meses mostra todos; 12 meses em tela estreita pula alguns", () => {
    expect(montarGrafico([[1, 2, 3]], 360, 250).passoDosRotulos).toBe(1);
    const doze = Array.from({ length: 12 }, (_, i) => i);
    expect(montarGrafico([doze], 1100, 230).passoDosRotulos).toBe(1);
    expect(montarGrafico([doze], 360, 250).passoDosRotulos).toBeGreaterThan(1);
  });

  it("sem series devolve geometria vazia sem erro", () => {
    const vazio = montarGrafico([], 720, 250);
    expect(vazio.series).toEqual([]);
    expect(vazio.xs).toEqual([]);
  });
});

describe("indiceMaisProximo", () => {
  const xs = [10, 20, 30, 40];
  it.each([
    [0, 0],
    [14, 0],
    [16, 1],
    [31, 2],
    [100, 3],
  ])("x=%i cai no mes %i", (x, esperado) => {
    expect(indiceMaisProximo(xs, x)).toBe(esperado);
  });

  it("lista vazia: -1", () => {
    expect(indiceMaisProximo([], 5)).toBe(-1);
  });
});
