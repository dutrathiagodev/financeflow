import { describe, expect, it } from "vitest";
import { arredondar, dividirEmParcelas, lerValor, somar, subtrair } from "./money";

describe("subtrair", () => {
  it("nao acumula erro de ponto flutuante", () => {
    expect(0.3 - 0.1).not.toBe(0.2);
    expect(subtrair(0.3, 0.1)).toBe(0.2);
    expect(subtrair(10, 12.5)).toBe(-2.5);
  });

  it("arredonda como arredondar (1.005 vale 1,01 nos dois)", () => {
    expect(arredondar(1.005)).toBe(1.01);
    expect(subtrair(1.005, 0)).toBe(1.01);
    expect(somar(1.005)).toBe(1.01);
  });
});

describe("dividirEmParcelas (RN12)", () => {
  function parcelas(total: number, n: number): number[] {
    const r = dividirEmParcelas(total, n);
    if (!r.ok) throw new Error(r.erro);
    return r.valor;
  }

  it("R$ 100,00 / 3 soma exatamente R$ 100,00", () => {
    const p = parcelas(100, 3);
    expect(p).toEqual([33.33, 33.33, 33.34]);
    expect(somar(...p)).toBe(100);
  });

  it("divisao exata fica igual", () => {
    expect(parcelas(90, 3)).toEqual([30, 30, 30]);
    expect(parcelas(50, 1)).toEqual([50]);
  });

  it("a soma sempre bate, de 1x a 12x, para valores quebrados", () => {
    for (const total of [0.01, 0.05, 1, 99.99, 100, 1234.56, 3333.33]) {
      for (let n = 1; n <= 12; n++) {
        expect(somar(...parcelas(total, n))).toBe(total);
      }
    }
  });

  it("so a ultima parcela ajusta os centavos: as outras sao iguais e ela nunca e menor", () => {
    for (const [total, n] of [[100, 7], [100.01, 3], [0.05, 3], [1234.56, 12]] as const) {
      const p = parcelas(total, n);
      const anteriores = p.slice(0, -1);
      expect(new Set(anteriores).size).toBeLessThanOrEqual(1);
      expect(p[n - 1]).toBeGreaterThanOrEqual(anteriores[0] ?? 0);
      // A sobra e menor que N centavos, entao a ultima passa das outras em menos de N centavos.
      expect(Math.round((p[n - 1] - (anteriores[0] ?? p[n - 1])) * 100)).toBeLessThan(n);
    }
  });

  it("rejeita valor invalido", () => {
    for (const v of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(dividirEmParcelas(v, 3)).toEqual({ ok: false, erro: "valor-invalido" });
    }
  });

  it("rejeita quantidade fora de 1 a 12", () => {
    for (const n of [0, -1, 13, 2.5, Number.NaN]) {
      expect(dividirEmParcelas(100, n)).toEqual({ ok: false, erro: "parcelas-invalidas" });
    }
  });
});

describe("arredondar", () => {
  it("arredonda a centavos", () => {
    expect(arredondar(1.005)).toBe(1.01);
    expect(arredondar(10.234)).toBe(10.23);
    expect(arredondar(0)).toBe(0);
  });
});

describe("somar", () => {
  it("nao acumula erro de ponto flutuante", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(somar(0.1, 0.2)).toBe(0.3);
  });

  it("lista vazia soma zero", () => {
    expect(somar()).toBe(0);
  });
});

describe("lerValor", () => {
  it.each([
    ["12,50", 12.5],
    ["1.234,56", 1234.56],
    ["R$ 10", 10],
    ["12.5", 12.5],
    ["0", 0],
    ["-3,2", -3.2],
  ])("le %s como %f", (texto, esperado) => {
    expect(lerValor(texto)).toBe(esperado);
  });

  it.each(["", "   ", "abc", "1,2,3", "12,5x", "--1"])("rejeita %j", (texto) => {
    expect(lerValor(texto)).toBeNull();
  });
});
