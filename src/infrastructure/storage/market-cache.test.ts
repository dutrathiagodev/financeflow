import { describe, expect, it } from "vitest";
import { CHAVE_DO_MERCADO, criarCacheDeMercado } from "./market-cache";

function armazenamentoFalso(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial));
  return {
    dados,
    getItem: (k: string) => dados.get(k) ?? null,
    setItem: (k: string, v: string) => void dados.set(k, v),
  };
}

const dados = { selic: { valor: 13.75, data: "2026-11-26" } };

describe("criarCacheDeMercado", () => {
  it("usa a chave financeflow:mercado:v1", () => {
    expect(CHAVE_DO_MERCADO).toBe("financeflow:mercado:v1");
  });

  it("guarda e le de volta", () => {
    const armazenamento = armazenamentoFalso();
    const cache = criarCacheDeMercado(() => armazenamento);
    cache.guardar({ dados, em: 123 });
    expect(armazenamento.dados.has(CHAVE_DO_MERCADO)).toBe(true);
    expect(cache.ler()).toEqual({ dados, em: 123 });
  });

  it("vazio ou lixo guardado volta null, sem erro", () => {
    expect(criarCacheDeMercado(() => armazenamentoFalso()).ler()).toBeNull();
    const lixo = armazenamentoFalso({ [CHAVE_DO_MERCADO]: "{nao e json" });
    expect(criarCacheDeMercado(() => lixo).ler()).toBeNull();
  });

  it("sem localStorage (servidor) nao quebra", () => {
    const cache = criarCacheDeMercado(() => null);
    expect(cache.ler()).toBeNull();
    expect(() => cache.guardar({ dados, em: 1 })).not.toThrow();
  });

  it("storage que lanca (cheio ou bloqueado) nao quebra", () => {
    const quebrado = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    const cache = criarCacheDeMercado(() => quebrado);
    expect(cache.ler()).toBeNull();
    expect(() => cache.guardar({ dados, em: 1 })).not.toThrow();
  });

  it("obter que lanca tambem nao quebra", () => {
    const cache = criarCacheDeMercado(() => {
      throw new Error("bloqueado");
    });
    expect(cache.ler()).toBeNull();
    expect(() => cache.guardar({ dados, em: 1 })).not.toThrow();
  });
});
