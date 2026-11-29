import { describe, it, expect } from "vitest";
import { exemplo } from "@/domain/account/examples";
import { criarStorageFinancas, lerCacheMercado, salvarCacheMercado } from "./financas";

function memoria(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear: () => map.clear(), key: i => [...map.keys()][i] ?? null,
    getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); },
  };
}
function abrir(storage: Storage) {
  const app = criarStorageFinancas(() => storage);
  expect(app.ler()).toBeNull();
  app.iniciar();
  return app;
}

describe("persistência da conta", () => {
  it("adiciona, recarrega, exclui e recarrega sem ressuscitar itens ou listas vazias", () => {
    const s = memoria();
    const a = abrir(s);
    expect(a.ler()).toEqual(exemplo);
    const nova = { ...exemplo.movimentacoes[0], id: "nova" };
    a.atualizar(conta => ({ ...conta, movimentacoes: [nova] }));
    const b = abrir(s);
    expect(b.ler()?.movimentacoes).toEqual([nova]);
    b.atualizar(conta => ({ ...conta, movimentacoes: [], cartoes: [], metas: [], investimentos: [] }));
    expect(abrir(s).ler()).toEqual({ movimentacoes: [], cartoes: [], metas: [], investimentos: [] });
    b.restaurar();
    expect(abrir(s).ler()).toEqual(exemplo);
  });
  it("migra o formato anterior, prioriza listas existentes e mantém compras órfãs", () => {
    const s = memoria();
    s.setItem("financeflow:conta:v1", JSON.stringify(exemplo));
    s.setItem("financeflow:cartoes", "[]");
    const conta = abrir(s).ler()!;
    expect(conta.cartoes).toEqual([]);
    expect(conta.movimentacoes).toHaveLength(3);
    expect(conta.movimentacoes[0].cartaoId).toBeUndefined();
    expect(conta.movimentacoes[0].pagamento).toBe("cartao");
    expect(s.getItem("financeflow:conta:v1")).toBeNull();
  });
  it("isola uma lista corrompida e conserva as outras após recarregar", () => {
    const s = memoria();
    abrir(s);
    s.setItem("financeflow:movimentacoes", "{!");
    expect(abrir(s).ler()).toEqual({ ...exemplo, movimentacoes: [] });
    expect(s.getItem("financeflow:movimentacoes")).toBe("[]");
  });
  it("remove cache expirada sem alterar as listas ou a preferência de tema", () => {
    const s = memoria();
    s.setItem("financeflow:tema", "dark");
    const cache = { em: 100, dados: { usd: { v: 5 } } };
    salvarCacheMercado(s, cache, 100);
    expect(lerCacheMercado(s, 101)).toEqual(cache);
    expect(lerCacheMercado(s, 3_600_100)).toBeNull();
    expect(s.getItem("financeflow:mercado:v1")).toBeNull();
    expect(s.getItem("financeflow:tema")).toBe("dark");
  });
});
