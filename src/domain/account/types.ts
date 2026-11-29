export type TipoMovimentacao = "receita" | "despesa";

/** Como a despesa foi paga (RF11). Sem o campo, vale "avista". A escolha no formulario entra no FF-0031. */
export type FormaDePagamento = "avista" | "cartao";

export type CorCartao = "roxo" | "laranja" | "verde" | "azul" | "vermelho" | "grafite";
export type Cartao = { id: string; nome: string; limite: number; cor: CorCartao; fechamentoDia: number; vencimentoDia: number };

export type Movimentacao = {
  id: string;
  descricao: string;
  /** Em reais, sempre maior que zero; o sinal vem do tipo. */
  valor: number;
  tipo: TipoMovimentacao;
  categoria: string;
  /** "AAAA-MM-DD" */
  data: string;
  /** Presente so em compras parceladas (RN12). O divisor de parcelas entra no card FF-0032. */
  parcela?: { atual: number; total: number; grupo?: string };
  pagamento?: FormaDePagamento;
  cartaoId?: string;
};

/** O que a pessoa digitou no formulario, ainda sem validar. */
export type RascunhoMovimentacao = {
  cartaoId?: string;
  parcelas?: number;
  descricao: string;
  valor: string;
  tipo: TipoMovimentacao;
  categoria: string;
  data: string;
};

export type CampoDoFormulario = "descricao" | "valor" | "categoria" | "data" | "pagamento" | "parcelas";

/** Codigos de erro da RN02. O texto mostrado fica em src/content. */
export type CodigoDeErro =
  | "cartao-invalido"
  | "parcelas-invalidas"
  | "descricao-vazia"
  | "valor-invalido"
  | "categoria-invalida"
  | "data-ausente"
  | "data-invalida";

export type ErrosDoFormulario = Partial<Record<CampoDoFormulario, CodigoDeErro>>;

export type Conta = { cartoes: Cartao[]; movimentacoes: Movimentacao[] };

export type Investimento = {
  id: string; nome: string; categoria: string; operacao: "aporte" | "resgate"; valor: number;
  data: string; idx?: "selic" | "cdi" | null; pct?: number;
};
export type Meta = { categoria: string; valor: number };
export type Financas = Conta & { investimentos: Investimento[]; metas: Meta[] };
