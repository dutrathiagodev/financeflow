// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import type { ErrosDoFormularioDeInvestimento } from "@/domain/account/types";
import { InvestmentForm } from "./investment-form";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let div: HTMLDivElement;
let root: Root;

beforeEach(() => {
  div = document.createElement("div");
  document.body.appendChild(div);
  root = createRoot(div);
  const recusa: ErrosDoFormularioDeInvestimento = { valor: "resgate-acima-do-investido" };
  act(() => root.render(<InvestmentForm onRegistrar={() => recusa} investidoNo={() => 0} nomes={[]} />));
});
afterEach(() => {
  act(() => root.unmount());
  div.remove();
});

const campo = <T extends Element>(seletor: string) => div.querySelector<T>(seletor)!;
const invalido = () => campo<HTMLInputElement>('input[name="valor"]').getAttribute("aria-invalid");

function enviarResgateRecusado() {
  act(() => campo<HTMLInputElement>('input[name="operacao"][value="resgate"]').click());
  act(() => campo<HTMLFormElement>("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(invalido()).toBe("true");
}

it("o erro de resgate acima do investido some ao voltar para Aporte", () => {
  enviarResgateRecusado();
  act(() => campo<HTMLInputElement>('input[name="operacao"][value="aporte"]').click());
  expect(invalido()).toBeNull();
  expect(div.textContent).not.toContain("Você só tem");
});

it("o erro some ao trocar a categoria", () => {
  enviarResgateRecusado();
  const select = campo<HTMLSelectElement>('select[name="categoria"]');
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(select, "Fundos");
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(invalido()).toBeNull();
});
