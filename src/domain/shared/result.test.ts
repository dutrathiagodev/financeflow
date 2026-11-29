import { describe, expect, it } from "vitest";
import { encadear, falha, mapear, ok, type Result } from "./result";

describe("ok e falha", () => {
  it("ok carrega o valor", () => {
    expect(ok(5)).toEqual({ ok: true, valor: 5 });
  });

  it("falha carrega o erro", () => {
    expect(falha("x")).toEqual({ ok: false, erro: "x" });
  });
});

describe("mapear", () => {
  it("transforma o valor de um sucesso", () => {
    expect(mapear(ok(2), (n) => n * 3)).toEqual(ok(6));
  });

  it("nao toca na falha", () => {
    const r: Result<number, string> = falha("erro");
    expect(mapear(r, (n) => n * 3)).toEqual(falha("erro"));
  });
});

describe("encadear", () => {
  const dividirPorDois = (n: number): Result<number, string> =>
    n % 2 === 0 ? ok(n / 2) : falha("impar");

  it("segue para a proxima operacao em caso de sucesso", () => {
    expect(encadear(ok(8), dividirPorDois)).toEqual(ok(4));
  });

  it("devolve a falha da proxima operacao", () => {
    expect(encadear(ok(3), dividirPorDois)).toEqual(falha("impar"));
  });

  it("para na primeira falha sem chamar a funcao", () => {
    let chamou = false;
    const r: Result<number, string> = falha("antes");
    encadear(r, (n) => {
      chamou = true;
      return ok(n);
    });
    expect(chamou).toBe(false);
  });
});
