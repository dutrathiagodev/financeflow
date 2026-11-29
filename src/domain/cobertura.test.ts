import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Rede de seguranca do FF-0043: confere, sem ferramenta extra, que cada funcao exportada do
// dominio aparece no teste do proprio arquivo e que cada regra de negocio (RN01 a RN15) que ja
// mora no dominio tem pelo menos um teste citando o codigo dela.

const RAIZ = join(process.cwd(), "src/domain");

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

const todos = arquivos(RAIZ).filter((c) => /\.ts$/.test(c));
const fontes = todos.filter((c) => !/\.test\.ts$/.test(c));
const testes = todos.filter((c) => /\.test\.ts$/.test(c));
const nome = (c: string) => relative(RAIZ, c).replaceAll("\\", "/");
const ler = (c: string) => readFileSync(c, "utf8");

/** Funcoes (e constantes de funcao) exportadas por um arquivo de dominio. */
function funcoesExportadas(codigo: string): string[] {
  const achadas = [
    ...codigo.matchAll(/^export (?:async )?function (\w+)/gm),
    ...codigo.matchAll(/^export const (\w+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*(?::[^=]+)?=>/gm),
  ];
  return achadas.map((m) => m[1]);
}

describe("cobertura: cada funcao exportada do dominio tem teste", () => {
  it.each(fontes.map((c) => [nome(c), c] as const))("%s", (_nome, caminho) => {
    const funcoes = funcoesExportadas(ler(caminho));
    if (funcoes.length === 0) return;
    const teste = caminho.replace(/\.ts$/, ".test.ts");
    expect(testes, `${nome(caminho)} exporta funcoes mas nao tem ${nome(teste)}`).toContain(teste);
    const textoDoTeste = ler(teste);
    const semTeste = funcoes.filter((f) => !new RegExp(`\\b${f}\\b`).test(textoDoTeste));
    expect(semTeste, `sem teste em ${nome(teste)}`).toEqual([]);
  });
});

// Regras que ainda nao moram no dominio: dependem dos cards de cartoes (fatura, remover cartao,
// RN04 na validacao) e de planilha/exportacao. Quando o codigo chegar, tire a regra desta lista.
const AINDA_SEM_CODIGO_NO_DOMINIO = ["RN04", "RN05", "RN06", "RN10", "RN11", "RN15"];

describe("cobertura: regras de negocio RN01 a RN15", () => {
  const textoDosTestes = testes.filter((c) => !c.endsWith("cobertura.test.ts")).map(ler).join("\n");
  const regras = Array.from({ length: 15 }, (_, i) => `RN${String(i + 1).padStart(2, "0")}`);
  const implementadas = regras.filter((r) => !AINDA_SEM_CODIGO_NO_DOMINIO.includes(r));

  it.each(implementadas)("%s tem pelo menos um teste", (regra) => {
    expect(textoDoTestes(textoDosTestes, regra)).toBe(true);
  });

  it.each(AINDA_SEM_CODIGO_NO_DOMINIO)("%s segue pendente: se ja tem teste, tire da lista acima", (regra) => {
    expect(textoDoTestes(textoDosTestes, regra)).toBe(false);
  });
});

function textoDoTestes(texto: string, regra: string): boolean {
  return new RegExp(`\\b${regra}\\b`).test(texto);
}
