import { Logo } from "./logo";

/**
 * Tela de carregamento: aparece enquanto os dados salvos no navegador sao lidos.
 * Reproduz o esqueleto do app (menu lateral, cabecalho, resumo e lista) com blocos que brilham,
 * para a pagina nao "pular" quando o conteudo chega. Sem estado: renderiza no servidor.
 */
export function LoadingScreen({ mensagem }: { mensagem: string }) {
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]" aria-busy="true">
      <p role="status" className="sr-only">
        {mensagem}
      </p>

      <aside aria-hidden="true" className="sticky top-0 hidden h-screen flex-col gap-3 bg-lateral px-3 pb-4 pt-6 lg:flex">
        <div className="mb-8 px-3 ff-pulsar">
          <Logo variante="escuro" tamanho="md" comSlogan />
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="ff-esqueleto ff-esqueleto-escuro h-11" />
        ))}
      </aside>

      <div aria-hidden="true" className="flex min-h-screen min-w-0 flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-5 lg:px-8 lg:py-6">
          <div className="grid flex-1 gap-2">
            <div className="ff-esqueleto h-[2rem] w-48 max-w-full" />
            <div className="ff-esqueleto h-4 w-72 max-w-full" />
          </div>
          <div className="ff-esqueleto size-11" />
        </div>

        <div className="mx-auto grid w-full max-w-[1360px] gap-4 px-4 pb-24 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="grid gap-3 rounded-base border border-regua bg-painel p-5">
                <div className="ff-esqueleto h-4 w-24" />
                <div className="ff-esqueleto h-[2.25rem] w-40 max-w-full" />
              </div>
            ))}
          </div>
          <div className="grid gap-3 rounded-base border border-regua bg-painel p-5">
            <div className="ff-esqueleto h-5 w-40" />
            <div className="ff-esqueleto h-40 w-full" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="ff-esqueleto h-14 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
