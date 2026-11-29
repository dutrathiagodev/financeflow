"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, SelectOptions } from "@/components/ui/field";
import { errosDaMeta, meta as textos } from "@/content/investimentos";
import { CATEGORIAS_DE_INVESTIMENTO } from "@/domain/account/categories";
import type {
  CampoDoFormularioDeMeta,
  ErrosDoFormularioDeMeta,
  RascunhoMeta,
} from "@/domain/account/types";

type GoalFormProps = {
  /** Recebe o rascunho; devolve os erros do dominio ou nada quando salvou. */
  onDefinir: (rascunho: RascunhoMeta) => ErrosDoFormularioDeMeta | null;
};

const rascunhoVazio = (categoria: string): RascunhoMeta => ({ categoria, valor: "" });

/** Formulario de meta: definir uma nova ou alterar a da categoria escolhida (RN09). */
export function GoalForm({ onDefinir }: GoalFormProps) {
  const prefixo = useId();
  const [rascunho, setRascunho] = useState<RascunhoMeta>(() => rascunhoVazio(CATEGORIAS_DE_INVESTIMENTO[0]));
  const [erros, setErros] = useState<ErrosDoFormularioDeMeta>({});

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = onDefinir(rascunho);
    if (resultado) {
      setErros(resultado);
      return;
    }
    setErros({});
    setRascunho(rascunhoVazio(rascunho.categoria));
  }

  const idErro = (campo: string) => `${prefixo}-erro-${campo}`;
  const aria = (campo: CampoDoFormularioDeMeta) =>
    erros[campo] ? { "aria-invalid": true, "aria-describedby": idErro(campo) } : {};
  const mensagem = (campo: CampoDoFormularioDeMeta) => {
    const codigo = erros[campo];
    return codigo ? errosDaMeta[codigo] : undefined;
  };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="grid grid-cols-2 gap-3">
        <Field label={textos.formulario.categoria} erro={mensagem("categoria")} erroId={idErro("categoria")}>
          <Select
            name="categoria-da-meta"
            value={rascunho.categoria}
            onChange={(e) => setRascunho((atual) => ({ ...atual, categoria: e.target.value }))}
            {...aria("categoria")}
          >
            <SelectOptions valores={CATEGORIAS_DE_INVESTIMENTO} />
          </Select>
        </Field>
        <Field label={textos.formulario.valor} erro={mensagem("valor")} erroId={idErro("valor")}>
          <Input
            name="valor-da-meta"
            inputMode="decimal"
            autoComplete="off"
            placeholder={textos.formulario.valorExemplo}
            value={rascunho.valor}
            onChange={(e) => setRascunho((atual) => ({ ...atual, valor: e.target.value }))}
            {...aria("valor")}
          />
        </Field>
      </div>
      <Button type="submit" size="sm" variant="outline">
        {textos.formulario.enviar}
      </Button>
    </form>
  );
}
