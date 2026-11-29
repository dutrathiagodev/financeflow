import { Card } from "@/components/ui/card";
import { divisao as textosDaDivisao, meta as textos } from "@/content/investimentos";
import type {
  CategoriaDeInvestimento,
  DivisaoPorCategoria,
  ErrosDoFormularioDeMeta,
  ProgressoDaMeta,
  RascunhoMeta,
} from "@/domain/account/types";
import { CategorySplit } from "./category-split";
import { GoalForm } from "./goal-form";
import { GoalProgress } from "./goal-progress";

type InvestmentBreakdownProps = {
  divisao: readonly DivisaoPorCategoria[];
  progressos: readonly ProgressoDaMeta[];
  onDefinirMeta: (rascunho: RascunhoMeta) => ErrosDoFormularioDeMeta | null;
  onRemoverMeta: (categoria: CategoriaDeInvestimento) => void;
};

/** Divisao por categoria e metas com barra de progresso (RF14, RN09). Sem meta, nao ha barra. */
export function InvestmentBreakdown({
  divisao,
  progressos,
  onDefinirMeta,
  onRemoverMeta,
}: InvestmentBreakdownProps) {
  return (
    <Card title={textosDaDivisao.titulo} className="min-w-0">
      <CategorySplit divisao={divisao} />
      <div className="mt-[18px] border-t border-regua-forte pt-4">
        <h3 className="mb-3 font-display text-[0.98rem] font-bold">{textos.titulo}</h3>
        {progressos.length === 0 ? (
          <p className="mb-4 text-[0.9rem] text-muted">{textos.vazio}</p>
        ) : (
          <ul className="mb-4 grid gap-4">
            {progressos.map((p) => (
              <GoalProgress key={p.categoria} progresso={p} onRemover={onRemoverMeta} />
            ))}
          </ul>
        )}
        <GoalForm onDefinir={onDefinirMeta} />
      </div>
    </Card>
  );
}
