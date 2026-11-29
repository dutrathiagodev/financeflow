"use client";

import { useId, useState, type FormEvent } from "react";
import { useToday } from "@/application/hooks/use-today";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, SelectOptions } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { errosDoFormulario, formulario, indices, resgateAcima } from "@/content/investimentos";
import { CATEGORIAS_DE_INVESTIMENTO } from "@/domain/account/categories";
import type {
  CampoDoFormularioDeInvestimento,
  ErrosDoFormularioDeInvestimento,
  IndiceDeReferencia,
  OperacaoDeInvestimento,
  RascunhoInvestimento,
} from "@/domain/account/types";
import { formatarReais } from "@/lib/format";

type InvestmentFormProps = {
  /** Recebe o rascunho; devolve os erros do dominio ou nada quando salvou. */
  onRegistrar: (rascunho: RascunhoInvestimento) => ErrosDoFormularioDeInvestimento | null;
  /** Quanto esta investido num investimento: so serve para a mensagem do resgate (RN08). */
  investidoNo: (nome: string, categoria?: string, ate?: string) => number;
  /** Nomes ja registrados, sugeridos no campo Nome (ajuda a resgatar do investimento certo). */
  nomes: readonly string[];
};

const opcoesDeOperacao = [
  { value: "aporte", label: formulario.aporte, tone: "aporte" },
  { value: "resgate", label: formulario.resgate, tone: "resgate" },
] as const;

function rascunhoVazio(operacao: OperacaoDeInvestimento, data: string): RascunhoInvestimento {
  return {
    nome: "",
    categoria: CATEGORIAS_DE_INVESTIMENTO[0],
    operacao,
    valor: "",
    data,
    idx: "",
    pct: "",
  };
}

/** Formulario de aporte e resgate (RF12, RF13). A validacao e do dominio; aqui so ha estado e eventos. */
export function InvestmentForm({ onRegistrar, investidoNo, nomes }: InvestmentFormProps) {
  const prefixo = useId();
  const hojeLocal = useToday();
  const [base, setBase] = useState<RascunhoInvestimento>(() => rascunhoVazio("aporte", ""));
  // A data fica vazia no estado ate a pessoa escolher; enquanto isso vale o dia de hoje.
  const rascunho = { ...base, data: base.data || hojeLocal };
  const [erros, setErros] = useState<ErrosDoFormularioDeInvestimento>({});

  function alterar(campo: keyof RascunhoInvestimento, valor: string) {
    setBase((atual) => ({ ...atual, [campo]: valor }));
    // O erro do valor depende da operacao e da categoria (resgate acima do investido): ao mudar
    // um deles (ou o nome) ele deixa de valer e some, em vez de ficar apontando para um estado antigo.
    if (campo === "operacao" || campo === "categoria" || campo === "nome") {
      setErros((atuais) => ({ ...atuais, valor: undefined }));
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = onRegistrar(rascunho);
    if (resultado) {
      setErros(resultado);
      return;
    }
    setErros({});
    setBase(rascunhoVazio(rascunho.operacao, ""));
  }

  const idErro = (campo: string) => `${prefixo}-erro-${campo}`;
  const aria = (campo: CampoDoFormularioDeInvestimento) =>
    erros[campo] ? { "aria-invalid": true, "aria-describedby": idErro(campo) } : {};
  const mensagem = (campo: CampoDoFormularioDeInvestimento) => {
    const codigo = erros[campo];
    if (!codigo) return undefined;
    if (codigo === "resgate-acima-do-investido") {
      return resgateAcima(formatarReais(investidoNo(rascunho.nome, rascunho.categoria, rascunho.data)));
    }
    return errosDoFormulario[codigo];
  };

  return (
    <Card title={formulario.titulo}>
      <form onSubmit={enviar} noValidate>
        <SegmentedControl
          name="operacao"
          legend={formulario.operacaoLegenda}
          options={[...opcoesDeOperacao]}
          value={rascunho.operacao}
          onChange={(e) => alterar("operacao", e.target.value as OperacaoDeInvestimento)}
          className="mb-4"
        />
        <Field label={formulario.nome} erro={mensagem("nome")} erroId={idErro("nome")}>
          <Input
            name="nome"
            autoComplete="off"
            list={`${prefixo}-nomes`}
            placeholder={formulario.nomeExemplo}
            value={rascunho.nome}
            onChange={(e) => alterar("nome", e.target.value)}
            {...aria("nome")}
          />
          <datalist id={`${prefixo}-nomes`}>
            {nomes.map((nome) => (
              <option key={nome} value={nome} />
            ))}
          </datalist>
        </Field>
        <Field label={formulario.categoria} erro={mensagem("categoria")} erroId={idErro("categoria")}>
          <Select
            name="categoria"
            value={rascunho.categoria}
            onChange={(e) => alterar("categoria", e.target.value)}
            {...aria("categoria")}
          >
            <SelectOptions valores={CATEGORIAS_DE_INVESTIMENTO} />
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={formulario.valor} erro={mensagem("valor")} erroId={idErro("valor")}>
            <Input
              name="valor"
              inputMode="decimal"
              autoComplete="off"
              placeholder={formulario.valorExemplo}
              value={rascunho.valor}
              onChange={(e) => alterar("valor", e.target.value)}
              {...aria("valor")}
            />
          </Field>
          <Field label={formulario.data} erro={mensagem("data")} erroId={idErro("data")}>
            <Input
              name="data"
              type="date"
              value={rascunho.data}
              onChange={(e) => alterar("data", e.target.value)}
              {...aria("data")}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={formulario.indice}>
            <Select
              name="idx"
              value={rascunho.idx}
              onChange={(e) => alterar("idx", e.target.value as IndiceDeReferencia | "")}
            >
              <option value="">{formulario.naoAcompanhar}</option>
              <SelectOptions
                valores={Object.keys(indices)}
                rotulo={(valor) => indices[valor as IndiceDeReferencia]}
              />
            </Select>
          </Field>
          <Field label={formulario.percentual} erro={mensagem("pct")} erroId={idErro("pct")}>
            <Input
              name="pct"
              inputMode="decimal"
              autoComplete="off"
              disabled={rascunho.idx === ""}
              placeholder={formulario.percentualExemplo}
              value={rascunho.pct}
              onChange={(e) => alterar("pct", e.target.value)}
              {...aria("pct")}
            />
          </Field>
        </div>
        <Button type="submit" block>
          {formulario.enviar[rascunho.operacao]}
        </Button>
      </form>
    </Card>
  );
}
