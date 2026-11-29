import type { Financas } from "./types";

export const exemplo: Financas = {
  investimentos: [{ id: "tesouro", nome: "Tesouro Selic", categoria: "Reserva de emergência", operacao: "aporte", valor: 200, data: "2026-11-12", idx: "selic", pct: 100 }],
  metas: [{ categoria: "Reserva de emergência", valor: 3000 }],
  cartoes: [
    { id: "nubank", nome: "Nubank", cor: "roxo", limite: 2500, fechamentoDia: 20, vencimentoDia: 27 },
    { id: "inter", nome: "Inter", cor: "laranja", limite: 1200, fechamentoDia: 5, vencimentoDia: 12 },
  ],
  movimentacoes: [
    { id: "cinema", descricao: "Cinema", valor: 42, tipo: "despesa", categoria: "Lazer", data: "2026-11-15", pagamento: "cartao", cartaoId: "inter" },
    { id: "livros", descricao: "Livros técnicos", valor: 129.8, tipo: "despesa", categoria: "Educação", data: "2026-11-12", pagamento: "cartao", cartaoId: "nubank" },
    { id: "streaming", descricao: "Streaming", valor: 39.9, tipo: "despesa", categoria: "Lazer", data: "2026-11-08", pagamento: "cartao", cartaoId: "inter" },
  ],
};
