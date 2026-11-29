import { describe, expect, it } from "vitest";
import { novoId } from "./id";

describe("novoId", () => {
  it("gera um UUID", () => {
    expect(novoId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it("nao repete", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => novoId()));
    expect(ids.size).toBe(1000);
  });
});
