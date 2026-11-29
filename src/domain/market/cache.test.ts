import { describe, expect, it } from "vitest";
import { cacheEstaFresco, indicadoresFaltando, mesclarDados, VALIDADE_DO_CACHE_MS } from "./cache";

describe("cacheEstaFresco (RN14: 1 hora)", () => {
  const em = 1_000_000;

  it("vale ate 1 h depois de gravado", () => {
    expect(cacheEstaFresco(em, em)).toBe(true);
    expect(cacheEstaFresco(em, em + VALIDADE_DO_CACHE_MS - 1)).toBe(true);
  });

  it("com 1 h ou mais, nao vale", () => {
    expect(cacheEstaFresco(em, em + VALIDADE_DO_CACHE_MS)).toBe(false);
    expect(cacheEstaFresco(em, em + 5 * VALIDADE_DO_CACHE_MS)).toBe(false);
  });

  it("gravado no futuro (relogio mudou) nao vale", () => {
    expect(cacheEstaFresco(em + 1, em)).toBe(false);
  });
});

describe("indicadoresFaltando", () => {
  it("lista o que nao tem valor", () => {
    expect(indicadoresFaltando({ selic: { valor: 1, data: null } })).toEqual([
      "cdi",
      "ipca",
      "usd",
      "eur",
      "btc",
    ]);
  });

  it("vazio quando os 6 existem", () => {
    const taxa = { valor: 1, data: null };
    const cot = { valor: 1, variacao: null };
    expect(indicadoresFaltando({ selic: taxa, cdi: taxa, ipca: taxa, usd: cot, eur: cot, btc: cot })).toEqual([]);
  });
});

describe("mesclarDados", () => {
  it("novo vence, e o que nao veio continua com o ultimo valor", () => {
    const antigos = { selic: { valor: 13, data: null }, usd: { valor: 5, variacao: 0 } };
    const novos = { usd: { valor: 6, variacao: 1 } };
    expect(mesclarDados(antigos, novos)).toEqual({
      selic: { valor: 13, data: null },
      usd: { valor: 6, variacao: 1 },
    });
  });

  it("nao altera os objetos recebidos", () => {
    const antigos = { usd: { valor: 5, variacao: 0 } };
    mesclarDados(antigos, { usd: { valor: 6, variacao: 1 } });
    expect(antigos.usd.valor).toBe(5);
  });
});
