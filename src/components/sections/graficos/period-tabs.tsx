import { graficos } from "@/content/graficos";
import { JANELAS, type Janela } from "@/domain/market/chart";
import { cn } from "@/lib/utils";

type PeriodTabsProps = {
  valor: Janela;
  onChange: (janela: Janela) => void;
};

/** Seletor de periodo (3, 6 ou 12 meses): botoes com aria-pressed, 44px de altura. */
export function PeriodTabs({ valor, onChange }: PeriodTabsProps) {
  return (
    <span
      role="group"
      aria-label={graficos.periodo.rotulo}
      className="inline-flex overflow-hidden rounded-base border border-regua-forte font-sans"
    >
      {JANELAS.map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={valor === n}
          aria-label={graficos.periodo.meses(n)}
          onClick={() => onChange(n)}
          className={cn(
            "min-h-11 min-w-11 cursor-pointer border-0 px-3 text-[0.875rem] font-semibold [&+&]:border-l [&+&]:border-regua-forte",
            valor === n ? "bg-primario text-primario-texto" : "bg-transparent text-muted hover:bg-hover",
          )}
        >
          <span className="max-lg:hidden">{graficos.periodo.meses(n)}</span>
          <span aria-hidden="true" className="lg:hidden">
            {graficos.periodo.curto(n)}
          </span>
        </button>
      ))}
    </span>
  );
}
