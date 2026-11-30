import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mercado as textos } from "@/content/mercado";
import type { EstadoDoMercado } from "@/application/market/carregar-mercado";
import type { Cotacao, IndicadorDeMercado, Taxa } from "@/domain/market/types";
import {
  formatarDataEHora,
  formatarPercentual,
  formatarReais,
  formatarReaisInteiros,
  formatarVariacao,
} from "@/lib/format";
import { MarketCell } from "./market-cell";

type MarketPanelProps = {
  /** null enquanto nada foi lido (primeira renderizacao, antes do cache). */
  estado: EstadoDoMercado | null;
  carregando: boolean;
  onAtualizar: () => void;
};

/** Aviso do estado atual (RN14), ou null quando esta tudo certo. */
function avisoDoMercado(estado: EstadoDoMercado | null, carregando: boolean): string | null {
  if (carregando || !estado) return null;
  const quando = estado.em === null ? null : formatarDataEHora(estado.em);
  const temValores = Object.keys(estado.dados).length > 0 && quando !== null;
  switch (estado.situacao) {
    case "sem-internet":
      return temValores ? textos.avisos.semInternetComValores(quando) : textos.avisos.semInternet;
    case "erro":
      return temValores ? textos.avisos.erroComValores(quando) : textos.avisos.erro;
    case "atualizado":
      return estado.faltando.length > 0 ? textos.avisos.parcial : null;
  }
}

const taxa = (t: Taxa | undefined) => (t ? formatarPercentual(t.valor) : textos.semValor);

function cotacao(chave: "usd" | "eur" | "btc", c: Cotacao | undefined) {
  if (!c) return { valor: textos.semValor, apoio: undefined, tom: undefined };
  const valor = chave === "btc" ? formatarReaisInteiros(c.valor) : formatarReais(c.valor);
  if (c.variacao === null) return { valor, apoio: undefined, tom: undefined };
  return {
    valor,
    apoio: `${formatarVariacao(c.variacao)} ${textos.hoje}`,
    tom: c.variacao < 0 ? ("queda" as const) : ("alta" as const),
  };
}

/** Painel "Mercado agora" (RF22): 6 indicadores, estado da busca e botao Atualizar. */
export function MarketPanel({ estado, carregando, onAtualizar }: MarketPanelProps) {
  const dados = estado?.dados ?? {};
  const aviso = avisoDoMercado(estado, carregando);
  const rotulo = (i: IndicadorDeMercado) => textos.indicadores[i].rotulo;
  const apoio = (i: IndicadorDeMercado) => textos.indicadores[i].apoio;

  let situacao = "";
  if (carregando) situacao = textos.atualizando;
  else if (estado?.situacao === "atualizado" && estado.em !== null) {
    situacao = textos.atualizadoEm(formatarDataEHora(estado.em));
  }

  return (
    <Card
      title={textos.titulo}
      aria-label={textos.titulo}
      action={
        <span className="flex items-center gap-3">
          <span role="status">{situacao}</span>
          <Button size="sm" variant="outline" onClick={onAtualizar} disabled={carregando}>
            {carregando ? <span className="ff-girar" aria-hidden="true" /> : null}
            {textos.atualizar}
          </Button>
        </span>
      }
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
        <MarketCell rotulo={rotulo("selic")} valor={taxa(dados.selic)} apoio={apoio("selic")} />
        <MarketCell rotulo={rotulo("cdi")} valor={taxa(dados.cdi)} apoio={apoio("cdi")} />
        <MarketCell rotulo={rotulo("ipca")} valor={taxa(dados.ipca)} apoio={apoio("ipca")} />
        {(["usd", "eur", "btc"] as const).map((chave) => {
          const c = cotacao(chave, dados[chave]);
          return <MarketCell key={chave} rotulo={rotulo(chave)} valor={c.valor} apoio={c.apoio} tom={c.tom} />;
        })}
      </div>
      {aviso ? (
        <p role="alert" className="mt-4 text-[0.88rem] text-muted">
          {aviso}
        </p>
      ) : null}
      <p className="mt-3 text-[0.875rem] text-muted">{textos.fonte}</p>
    </Card>
  );
}
