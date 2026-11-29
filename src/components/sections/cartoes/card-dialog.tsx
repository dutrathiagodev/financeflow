"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { validarCartao, type ErrosCartao } from "@/domain/account/cards";
import { CORES_DO_CARTAO } from "@/domain/account/categories";
import type { Cartao, CorDoCartao } from "@/domain/account/types";
import { novoId } from "@/domain/shared/id";

const cores: Record<CorDoCartao, string> = {
  roxo: "bg-cartao-roxo", laranja: "bg-cartao-laranja", verde: "bg-cartao-verde",
  azul: "bg-cartao-azul", vermelho: "bg-cartao-vermelho", grafite: "bg-cartao-grafite",
};

export function CardDialog({ onSalvar }: { onSalvar: (c: Cartao) => void }) {
  const prefixo = useId();
  const [aberto, setAberto] = useState(false);
  const [cor, setCor] = useState<CorDoCartao>("roxo");
  const [erros, setErros] = useState<ErrosCartao>({});
  function fechar() { setAberto(false); setErros({}); setCor("roxo"); }
  function campoErro(k: keyof ErrosCartao) { return { erro: erros[k], erroId: prefixo + k }; }
  function acessivel(k: keyof ErrosCartao) {
    return { "aria-invalid": !!erros[k], "aria-describedby": erros[k] ? prefixo + k : undefined };
  }
  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const ler = (k: string) => String(dados.get(k) ?? "");
    const resultado = validarCartao({ nome: ler("nome"), limite: ler("limite"), cor,
      fechamentoDia: ler("fechamentoDia"), vencimentoDia: ler("vencimentoDia") });
    if (!resultado.ok) { setErros(resultado.erro); return; }
    onSalvar({ id: novoId(), ...resultado.valor });
    fechar();
  }
  return <>
    <Button onClick={() => setAberto(true)}><span aria-hidden="true">＋</span> Novo cartão</Button>
    <Sheet aberto={aberto} onFechar={fechar} titulo="Novo cartão" rotuloFechar="Fechar cadastro de cartão" modal>
      <h2 className="mb-5 flex min-h-11 items-center font-display text-xl font-bold">Novo cartão</h2>
      <form onSubmit={salvar} noValidate>
        <Field label="Nome do cartão" {...campoErro("nome")}><Input {...acessivel("nome")} name="nome" required maxLength={60} placeholder="Ex.: Nubank" /></Field>
        <Field label="Limite (R$)" {...campoErro("limite")}><Input {...acessivel("limite")} name="limite" required inputMode="decimal" placeholder="2.500,00" /></Field>
        <Field label="Cor do cartão" className="lg:hidden" {...campoErro("cor")}>
          <Select {...acessivel("cor")} name="cor" value={cor} onChange={e => setCor(e.target.value as CorDoCartao)}>
            {CORES_DO_CARTAO.map(opcao => (
              <option key={opcao} value={opcao}>{opcao[0].toUpperCase() + opcao.slice(1)}</option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dia do fechamento" {...campoErro("fechamentoDia")}><Input {...acessivel("fechamentoDia")} name="fechamentoDia" required type="number" min="1" max="31" placeholder="20" /></Field>
          <Field label="Dia do vencimento" {...campoErro("vencimentoDia")}><Input {...acessivel("vencimentoDia")} name="vencimentoDia" required type="number" min="1" max="31" placeholder="27" /></Field>
        </div>
        <fieldset className="mb-5 hidden lg:block" aria-invalid={!!erros.cor} aria-describedby={erros.cor ? prefixo+"-paleta" : undefined}>
          <legend className="mb-2 font-semibold">Cor do cartão</legend>
          <div className="flex flex-wrap gap-3">
            {CORES_DO_CARTAO.map(opcao => <label key={opcao} title={opcao} className="cursor-pointer">
              <input className="peer sr-only" type="radio" name="paleta" value={opcao} aria-label={opcao} checked={opcao === cor} onChange={() => setCor(opcao)} />
              <span className={`block size-11 rounded-full peer-checked:ring-2 peer-checked:ring-tinta peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 ${cores[opcao]}`} />
            </label>)}
          </div>
          {erros.cor && <p id={prefixo+"-paleta"} role="alert">{erros.cor}</p>}
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button variant="outline" className="max-lg:hidden" onClick={() => fechar()}>Cancelar</Button>
          <Button type="submit" className="max-lg:w-full">Salvar cartão</Button>
        </div>
      </form>
    </Sheet>
  </>;
}
