import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { DivisaoPorCategoria, ProgressoDaMeta } from "@/domain/account/types";
import { CategorySplit } from "./category-split";
import { GoalForm } from "./goal-form";
import { GoalProgress } from "./goal-progress";
import { InvestmentBreakdown } from "./investment-breakdown";

const html = (el: React.ReactElement) => renderToStaticMarkup(el).replaceAll("\u00a0", " ");
const nada = () => null;

const reserva: ProgressoDaMeta = {
  categoria: "Reserva de emergência",
  investido: 1200,
  meta: 3000,
  pct: 40,
  falta: 1800,
  atingida: false,
};

describe("ProgressBar", () => {
  it("expoe o valor para leitores de tela", () => {
    const out = html(<ProgressBar value={40} label="Meta" />);
    expect(out).toContain('role="progressbar"');
    expect(out).toContain('aria-valuenow="40"');
    expect(out).toContain("width:40%");
  });

  it("corta o que passa de 100 e o que fica abaixo de 0", () => {
    expect(html(<ProgressBar value={250} label="Meta" />)).toContain("width:100%");
    expect(html(<ProgressBar value={-5} label="Meta" />)).toContain("width:0%");
  });
});

describe("GoalProgress (RN09)", () => {
  it('o texto acompanha a barra: "R$ 1.200,00 de R$ 3.000,00 · 40%"', () => {
    const out = html(<ul><GoalProgress progresso={reserva} onRemover={nada} /></ul>);
    expect(out).toContain("R$ 1.200,00 de R$ 3.000,00 · 40%");
    expect(out).toContain("Meta: Reserva de emergência");
    expect(out).toContain("Faltam R$ 1.800,00");
  });

  it("acima da meta mostra 100% e avisa que foi atingida", () => {
    const acima = { ...reserva, investido: 4500, pct: 100, falta: 0, atingida: true };
    const out = html(<ul><GoalProgress progresso={acima} onRemover={nada} /></ul>);
    expect(out).toContain("R$ 4.500,00 de R$ 3.000,00 · 100%");
    expect(out).toContain('aria-valuenow="100"');
    expect(out).toContain("Meta atingida");
    expect(out).not.toContain("Faltam");
  });

  it("tem botao de remover com nome acessivel", () => {
    const out = html(<ul><GoalProgress progresso={reserva} onRemover={nada} /></ul>);
    expect(out).toContain('aria-label="Remover a meta de Reserva de emergência"');
  });
});

describe("CategorySplit (RF14)", () => {
  const divisao: DivisaoPorCategoria[] = [
    { categoria: "Reserva de emergência", valor: 750, pct: 75 },
    { categoria: "Fundos", valor: 250, pct: 25 },
  ];

  it("lista cada categoria com valor e %", () => {
    const out = html(<CategorySplit divisao={divisao} />);
    expect(out).toContain("R$ 750,00 · 75%");
    expect(out).toContain("R$ 250,00 · 25%");
    expect(out).toContain("Fundos");
  });

  it("sem investimento mostra so a dica, sem barra", () => {
    const out = html(<CategorySplit divisao={[]} />);
    expect(out).toContain("a divisão por categoria aparece aqui");
    expect(out).not.toContain('role="img"');
  });
});

describe("InvestmentBreakdown", () => {
  it("sem meta, a barra nao aparece e nada quebra", () => {
    const out = html(
      <InvestmentBreakdown divisao={[]} progressos={[]} onDefinirMeta={nada} onRemoverMeta={nada} />,
    );
    expect(out).not.toContain('role="progressbar"');
    expect(out).toContain("Sem meta por enquanto");
    expect(out).toContain("Salvar meta");
  });

  it("com meta, mostra a barra e o formulario juntos", () => {
    const out = html(
      <InvestmentBreakdown divisao={[]} progressos={[reserva]} onDefinirMeta={nada} onRemoverMeta={nada} />,
    );
    expect(out).toContain('role="progressbar"');
    expect(out).not.toContain("Sem meta por enquanto");
    expect(out).toContain("Salvar meta");
  });
});

describe("GoalForm", () => {
  it("oferece as 5 categorias e o campo de valor", () => {
    const out = html(<GoalForm onDefinir={nada} />);
    for (const c of ["Reserva de emergência", "Renda fixa", "Renda variável", "Fundos", "Outros"]) {
      expect(out).toContain(`>${c}</option>`);
    }
    expect(out).toContain("Valor da meta (R$)");
    expect(out).toContain('name="valor-da-meta"');
  });
});
