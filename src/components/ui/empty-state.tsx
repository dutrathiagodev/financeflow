import type { ReactNode } from "react";

type EmptyStateProps = {
  titulo: string;
  dica: string;
  /** Acao opcional abaixo do texto (ex.: "Limpar filtros"). */
  children?: ReactNode;
};

/** Estado vazio de uma lista: titulo, dica e uma acao opcional. Sem texto proprio. */
export function EmptyState({ titulo, dica, children }: EmptyStateProps) {
  return (
    <div className="py-6 text-center">
      <p className="font-display text-[1.05rem] font-bold tracking-[-0.01em]">{titulo}</p>
      <p className="mt-1 text-muted">{dica}</p>
      {children}
    </div>
  );
}
