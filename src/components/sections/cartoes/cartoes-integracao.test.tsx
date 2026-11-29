// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { TransactionsProvider } from "@/application/hooks/transactions-provider";
import { Cartoes } from "./cartoes";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let div: HTMLDivElement;
let root: Root;
beforeEach(() => {
  localStorage.clear();
  const movimentos = ["a", "b"].flatMap(grupo => [1, 2, 3].map(atual => ({
    id: grupo + atual, cartaoId: "inter", pagamento: "cartao", tipo: "despesa", descricao: grupo + atual,
    data: "2026-11-10", valor: 10, categoria: "Lazer", parcela: { grupo, atual, total: 3 },
  })));
  localStorage.setItem("financeflow:movimentacoes", JSON.stringify(movimentos));
  div = document.createElement("div");
  document.body.appendChild(div);
  root = createRoot(div);
  act(() => root.render(<TransactionsProvider><Cartoes /></TransactionsProvider>));
});
afterEach(() => { act(() => root.unmount()); div.remove(); localStorage.clear(); });
function clicar(rotulo: string) {
  const botao = [...div.querySelectorAll("button")].find(b => b.getAttribute("aria-label") === rotulo || b.textContent.trim() === rotulo);
  expect(botao, rotulo).toBeDefined();
  act(() => botao!.click());
}
const ids = () => JSON.parse(localStorage.getItem("financeflow:movimentacoes")!).map((m: {id:string}) => m.id);
it("pede confirmação, exclui uma parcela ou o grupo e desfaz sem afetar outra compra", () => {
  clicar("Excluir a2");
  expect(ids()).toHaveLength(6);
  clicar("Só esta parcela");
  expect(ids()).toEqual(["a1","a3","b1","b2","b3"]);
  clicar("Desfazer");
  clicar("Excluir a2");
  clicar("Todas do grupo");
  expect(ids()).toEqual(["b1","b2","b3"]);
  clicar("Desfazer");
  expect(ids()).toEqual(["a1","a2","a3","b1","b2","b3"]);
});
it("apresenta erros acessíveis e não grava um cartão inválido", () => {
  const antes = localStorage.getItem("financeflow:cartoes");
  act(() => div.querySelector<HTMLButtonElement>("button")!.click());
  const form = div.querySelector("form")!;
  act(() => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  for (const nome of ["nome","limite","fechamentoDia","vencimentoDia"]) {
    const campo = form.elements.namedItem(nome) as HTMLInputElement;
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(campo.getAttribute("aria-describedby")!)?.textContent).toBeTruthy();
  }
  expect(localStorage.getItem("financeflow:cartoes")).toBe(antes);
});
