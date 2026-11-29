import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Guardas automaticas do checklist de acessibilidade (PRD secao 9): o que da para checar no
// codigo fica aqui, para nenhuma tela nova quebrar a regra sem o teste avisar.

const RAIZ = join(process.cwd(), "src");

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

const codigo = arquivos(RAIZ)
  .filter((c) => /\.tsx?$/.test(c) && !/\.test\.tsx?$/.test(c))
  .map((c) => ({ caminho: relative(RAIZ, c).replaceAll("\\", "/"), texto: readFileSync(c, "utf8") }));

// Excecoes documentadas: rotulos de icone do menu do celular (5 itens em 360px) e o slogan
// decorativo do logo, que nao e texto de apoio.
const EXCECOES_DE_TAMANHO = new Set(["components/layout/nav-links.tsx", "components/layout/logo.tsx"]);

describe("acessibilidade: tamanhos", () => {
  it("texto de apoio tem no minimo 14px (0.875rem)", () => {
    const ruins = codigo
      .filter((a) => !EXCECOES_DE_TAMANHO.has(a.caminho))
      .flatMap((a) =>
        [...a.texto.matchAll(/text-\[(\d*\.?\d+)(rem|px)\]/g)]
          .filter(([, n, un]) => (un === "rem" ? Number(n) * 16 : Number(n)) < 14 - 0.01)
          .map(([trecho]) => `${a.caminho}: ${trecho}`),
      );
    expect(ruins).toEqual([]);
  });

  it("nenhum alvo de toque fixo abaixo de 44px (min-h / size / h-)", () => {
    const ruins = codigo.flatMap((a) =>
      [...a.texto.matchAll(/\b(?:min-h|size|h)-(?:\[(\d+)px\]|(\d+))\b/g)]
        .map(([trecho, px, escala]) => ({ trecho, valor: px ? Number(px) : Number(escala) * 4 }))
        // 16 a 43px so e problema em controles; icones (size-4/5) e linhas finas ficam de fora.
        .filter(({ valor, trecho }) => valor >= 32 && valor < 44 && !/^size-\[?(1\d|2\d|3[01])/.test(trecho))
        .map(({ trecho }) => `${a.caminho}: ${trecho}`),
    );
    expect(ruins).toEqual([]);
  });
});

describe("acessibilidade: movimento e foco", () => {
  const css = readFileSync(join(RAIZ, "app/globals.css"), "utf8");

  it("respeita prefers-reduced-motion para transicao e animacao", () => {
    const bloco = css.slice(css.indexOf("prefers-reduced-motion"));
    expect(bloco).toContain("transition: none");
    expect(bloco).toContain("animation-duration");
  });

  it("foco por teclado e visivel e nunca removido sem substituto", () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid/);
    const semOutline = codigo.filter((a) => /\boutline-none\b/.test(a.texto) && !/focus/.test(a.texto));
    // Containers focaveis so por codigo (tabIndex -1) podem tirar o contorno.
    expect(semOutline.map((a) => a.caminho).filter((c) => !/app-shell|sheet/.test(c))).toEqual([]);
  });
});

describe("acessibilidade: estrutura", () => {
  it("existe um unico h1 visivel por tela (cabecalho compartilhado; Cartoes mostra o seu so no celular)", () => {
    const comH1 = codigo.filter((a) => /<h1[\s>]/.test(a.texto)).map((a) => a.caminho);
    expect(comH1).toEqual(["components/layout/header.tsx", "components/sections/cartoes/cartoes.tsx"]);
    // Em /cartoes o cabecalho esconde o titulo no celular (hidden) e o da pagina some no computador.
    const cartoes = codigo.find((a) => a.caminho === "components/sections/cartoes/cartoes.tsx")?.texto ?? "";
    expect(cartoes).toMatch(/<h1[^>]*lg:hidden/);
    const cabecalho = codigo.find((a) => a.caminho === "components/layout/header.tsx")?.texto ?? "";
    expect(cabecalho).toMatch(/cartoes \? "hidden min-w-0 flex-1 lg:block"/);
  });
});
