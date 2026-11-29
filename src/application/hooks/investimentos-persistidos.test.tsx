// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { TransactionsProvider } from "./transactions-provider";
import { useInvestments } from "./use-investments";
import { useGoals } from "./use-goals";

function Carteira() {
  const { investimentos, registrar } = useInvestments();
  const { metas, definir } = useGoals(investimentos);
  return <>
    <button onClick={() => registrar({ nome: "CDB", categoria: "Renda fixa", operacao: "aporte", valor: "200",
      data: "2026-11-30", idx: "cdi", pct: "100" })}>Aportar</button>
    <button onClick={() => definir({ categoria: "Renda fixa", valor: "400" })}>Definir meta</button>
    <output>{investimentos[0]?.nome} / {metas[0]?.valor}</output>
  </>;
}

it("aportes e metas gravados pelos hooks voltam ao reabrir o provedor", () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  localStorage.setItem("financeflow:investimentos", "[]");
  const div = document.createElement("div");
  function abrir() {
    const root = createRoot(div);
    act(() => root.render(<TransactionsProvider><Carteira /></TransactionsProvider>));
    return root;
  }
  let root = abrir();
  act(() => div.querySelectorAll("button")[0].click());
  act(() => div.querySelectorAll("button")[1].click());
  act(() => root.unmount());
  root = abrir();
  expect(div.querySelector("output")?.textContent).toBe("CDB / 400");
  act(() => root.unmount());
  localStorage.clear();
});
