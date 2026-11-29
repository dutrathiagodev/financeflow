import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("mostra titulo e dica", () => {
    const out = renderToStaticMarkup(<EmptyState titulo="Nada aqui." dica="Registre algo." />);
    expect(out).toContain("Nada aqui.");
    expect(out).toContain("Registre algo.");
  });

  it("mostra a acao abaixo do texto quando ha", () => {
    const out = renderToStaticMarkup(
      <EmptyState titulo="T" dica="D">
        <button type="button">Limpar</button>
      </EmptyState>,
    );
    expect(out.indexOf("D</p>")).toBeLessThan(out.indexOf("Limpar"));
  });
});
