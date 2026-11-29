export type TipoMovimentacao = "receita" | "despesa";

/** Como a despesa foi paga (RF11). Sem o campo, vale "avista". A escolha no formulario entra no FF-0031. */
export type FormaDePagamento = "avista" | "cartao";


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
  /** Cartao usado (RN04: so despesa). Ausente ou null = "sem cartao" (RN06). */
  cartaoId?: string | null;
};

/** Cores de cartao do PRD (secao 5). */
export type CorDoCartao = "roxo" | "laranja" | "verde" | "azul" | "vermelho" | "grafite";

export type Cartao = {
  id: string;
  nome: string;
  /** Em reais, sempre maior que zero. */
  limite: number;
  /** Dia do mes (1 a 31). */
  fechamentoDia: number;
  /** Dia do mes (1 a 31). */
  vencimentoDia: number;
  cor: CorDoCartao;
};

/** RN07: aportes e resgates ficam numa lista propria, fora das movimentacoes. */
export type OperacaoDeInvestimento = "aporte" | "resgate";

/** Indice que o investimento acompanha; null = nao acompanhar. */
export type IndiceDeReferencia = "selic" | "cdi";

export type CategoriaDeInvestimento =
  | "Reserva de emergência"
  | "Renda fixa"
  | "Renda variável"
  | "Fundos"
  | "Outros";

export type Investimento = {
  id: string;
  nome: string;
  categoria: CategoriaDeInvestimento;
  operacao: OperacaoDeInvestimento;
  /** Em reais, sempre maior que zero. */
  valor: number;
  /** "AAAA-MM-DD" */
  data: string;
  idx: IndiceDeReferencia | null;
  /** Percentual do indice, ex.: 100 = 100% do CDI. */
  pct: number;
};

/** RN09: meta opcional, uma por categoria de investimento. */
export type Meta = {
  categoria: CategoriaDeInvestimento;
  valor: number;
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

/** O que a pessoa digitou no formulario de investimento, ainda sem validar. */
export type RascunhoInvestimento = {
  nome: string;
  categoria: string;
  operacao: OperacaoDeInvestimento;
  valor: string;
  data: string;
  /** "" = nao acompanhar nenhum indice. */
  idx: IndiceDeReferencia | "";
  /** Percentual do indice digitado; vazio vale 100. */
  pct: string;
};

export type CampoDoFormularioDeInvestimento = "nome" | "categoria" | "valor" | "data" | "pct";

/** Codigos de erro de RF12/RF13/RN08. O texto mostrado fica em src/content. */
export type CodigoDeErroDeInvestimento =
  | "nome-vazio"
  | "categoria-invalida"
  | "valor-invalido"
  | "data-ausente"
  | "data-invalida"
  | "percentual-invalido"
  | "resgate-acima-do-investido";

export type ErrosDoFormularioDeInvestimento = Partial<
  Record<CampoDoFormularioDeInvestimento, CodigoDeErroDeInvestimento>
>;

/** O que a pessoa digitou no formulario de meta, ainda sem validar. */
export type RascunhoMeta = {
  categoria: string;
  valor: string;
};

export type CampoDoFormularioDeMeta = "categoria" | "valor";

/** Codigos de erro de RN09. O texto mostrado fica em src/content. */
export type CodigoDeErroDeMeta = "categoria-invalida" | "valor-invalido";

export type ErrosDoFormularioDeMeta = Partial<Record<CampoDoFormularioDeMeta, CodigoDeErroDeMeta>>;

/** Quanto da carteira esta em cada categoria (RF14). */
export type DivisaoPorCategoria = {
  categoria: CategoriaDeInvestimento;
  /** Em reais: aportes - resgates da categoria. Sempre maior que zero. */
  valor: number;
  /** Fatia do total investido, de 0 a 100 (inteiro). */
  pct: number;
};

/** Progresso de uma meta (RN09). */
export type ProgressoDaMeta = {
  categoria: CategoriaDeInvestimento;
  investido: number;
  meta: number;
  /** investido / meta, inteiro, limitado a 100. */
  pct: number;
  /** Quanto falta para a meta; 0 quando ja foi atingida. */
  falta: number;
  atingida: boolean;
};

export type Conta = { cartoes: Cartao[]; movimentacoes: Movimentacao[] };
export type Financas = Conta & { investimentos: Investimento[]; metas: Meta[] };
