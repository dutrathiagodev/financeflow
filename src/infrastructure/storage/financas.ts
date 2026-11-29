import { exemplo } from "@/domain/account/examples";
import { decodificar, parseCartoes, parseInvestimentos, parseMetas, parseMovimentacoes } from "@/domain/account/parse";
import type { Financas } from "@/domain/account/types";

const listas = ["movimentacoes", "cartoes", "investimentos", "metas"] as const;
const chave = (lista: string) => "financeflow:" + lista;
const legado = chave("conta:v1");


function lerListas(storage: Storage): Financas {
  const antiga = decodificar(storage.getItem(legado));
  const primeiraVisita = !listas.some(lista => storage.getItem(chave(lista)) !== null) && storage.getItem(legado) === null;
  function origem(lista: keyof Financas) {
    const salvo = storage.getItem(chave(lista));
    if (salvo !== null) return decodificar(salvo);
    if (antiga && typeof antiga === "object" && Object.hasOwn(antiga, lista)) return Reflect.get(antiga, lista);
    return primeiraVisita ? exemplo[lista] : [];
  }
  const cartoes = parseCartoes(origem("cartoes"));
  const ids = new Set(cartoes.map(c => c.id));
  const movimentacoes = parseMovimentacoes(origem("movimentacoes")).map(m =>
    m.cartaoId && !ids.has(m.cartaoId) ? { ...m, cartaoId: undefined } : m);
  return { cartoes, movimentacoes, investimentos: parseInvestimentos(origem("investimentos")), metas: parseMetas(origem("metas")) };
}

/** Grava só as listas alteradas e reverte o lote se faltar espaço no meio. */
function gravar(storage: Storage, conta: Financas, antes?: Financas) {
  const anteriores = new Map<string, string | null>();
  try {
    for (const lista of listas) {
      if (antes && conta[lista] === antes[lista]) continue;
      const k = chave(lista);
      const texto = JSON.stringify(conta[lista]);
      const original = storage.getItem(k);
      if (texto === original) continue;
      if (!antes && original !== null) storage.setItem(k + ":backup", original);
      storage.setItem(k, texto);
      anteriores.set(k, original);
    }
  } catch (erro) {
    for (const [k, original] of anteriores) {
      if (original === null) storage.removeItem(k);
      else storage.setItem(k, original);
    }
    throw erro;
  }
}

export function criarStorageFinancas(obterStorage: () => Storage) {
  let conta: Financas | null = null;
  let armazenamento: Storage | null = null;
  const ouvintes = new Set<() => void>();
  function notificar() { ouvintes.forEach(fn => fn()); }
  function iniciar() {
    if (conta !== null) return;
    try {
      armazenamento = obterStorage();
      conta = lerListas(armazenamento);
      gravar(armazenamento, conta);
      armazenamento.removeItem(legado);
    } catch {
      armazenamento = null;
      conta ??= exemplo;
    }
    notificar();
  }
  function sincronizar(e: StorageEvent) {
    if (!armazenamento || !conta || e.storageArea !== armazenamento) return;
    if (e.key === null) conta = lerListas(armazenamento);
    else {
      const lista = listas.find(nome => chave(nome) === e.key);
      if (!lista) return;
      const dados = decodificar(armazenamento.getItem(e.key));
      switch (lista) {
        case "cartoes": conta = { ...conta, cartoes: parseCartoes(dados) }; break;
        case "movimentacoes": conta = { ...conta, movimentacoes: parseMovimentacoes(dados) }; break;
        case "investimentos": conta = { ...conta, investimentos: parseInvestimentos(dados) }; break;
        case "metas": conta = { ...conta, metas: parseMetas(dados) }; break;
      }
    }
    notificar();
  }
  function atualizar(alterar: (atual: Financas) => Financas) {
    iniciar();
    const anterior = conta!;
    const nova = alterar(anterior);
    if (armazenamento) gravar(armazenamento, nova, anterior);
    conta = nova;
    notificar();
  }
  return {
    iniciar, atualizar, sincronizar,
    ler: () => conta,
    restaurar: () => atualizar(() => exemplo),
    assinar(fn: () => void) {
      ouvintes.add(fn);
      return () => { ouvintes.delete(fn); };
    },
  };
}
