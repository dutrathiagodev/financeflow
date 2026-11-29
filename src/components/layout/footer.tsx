import { rodape } from "@/content/navegacao";

type FooterProps = {
  /**
   * Volta para os dados de exemplo. Enquanto nao houver persistencia (FF-0038) nem dados de
   * exemplo, ninguem passa esta funcao e o botao fica desativado.
   */
  lateral?: boolean;
  onRestaurar?: () => void;
};

/** Rodape com o aviso de privacidade e o botao de restaurar. Reserva espaco para a barra inferior. */
export function Footer({ onRestaurar, lateral }: FooterProps) {
  return (
    <footer className={lateral ? "mt-auto border-t border-creme/20 px-1 pt-4 text-[0.875rem] text-creme" : "flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-regua px-4 py-4 pb-[calc(88px+env(safe-area-inset-bottom))] text-[0.875rem] text-muted lg:hidden"}>
      <p>{rodape.aviso}</p>
      <button
        type="button"
        onClick={onRestaurar}
        disabled={!onRestaurar}
        className="min-h-11 cursor-pointer font-semibold underline underline-offset-2 hover:text-musgo disabled:cursor-default disabled:no-underline disabled:opacity-40"
      >
        {rodape.restaurar}
      </button>
    </footer>
  );
}
