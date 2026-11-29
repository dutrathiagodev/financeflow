"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import type { Cartao, CorCartao } from "@/domain/account/types";
import { novoId } from "@/domain/shared/id";
import { lerValor } from "@/domain/shared/money";

const cores: Record<CorCartao, string> = {
  roxo: "bg-cartao-roxo", laranja: "bg-cartao-laranja", verde: "bg-cartao-verde",
  azul: "bg-cartao-azul", vermelho: "bg-cartao-vermelho", grafite: "bg-cartao-grafite",
};

export function CardDialog({ onSalvar }: { onSalvar: (c: Cartao) => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [cor, setCor] = useState<CorCartao>("roxo");
  const [erro, setErro] = useState("");

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const limite = lerValor(String(dados.get("limite")));
    if (!nome || limite === null || limite <= 0) {
      setErro(!nome ? "Informe o nome do cartão." : "Informe um limite maior que zero.");
      return;
    }
    onSalvar({ id: novoId(), nome, limite, cor,
      fechamentoDia: Number(dados.get("fechamento")), vencimentoDia: Number(dados.get("vencimento")) });
    modal.current?.close();
  }

  return <>
    <Button onClick={() => modal.current?.showModal()}><span aria-hidden="true">＋</span> Novo cartão</Button>
    <dialog ref={modal} aria-labelledby="novo-cartao-titulo"
      onClose={() => { modal.current?.querySelector("form")?.reset(); setErro(""); setCor("roxo"); }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-base border border-regua-forte bg-painel p-[22px] pb-[calc(22px+env(safe-area-inset-bottom))] text-tinta backdrop:bg-lateral/65 lg:inset-0 lg:m-auto lg:w-[440px] lg:rounded-base lg:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="novo-cartao-titulo" className="font-display text-xl font-bold">Novo cartão</h2>
        <IconButton aria-label="Fechar cadastro de cartão" className="lg:hidden" onClick={() => modal.current?.close()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="1.8">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </IconButton>
      </div>
      <form onSubmit={salvar}>
        <Field label="Nome do cartão"><Input name="nome" required maxLength={60} placeholder="Ex.: Nubank" /></Field>
        <Field label="Limite (R$)"><Input name="limite" required inputMode="decimal" placeholder="2.500,00" /></Field>
        <Field label="Cor do cartão" className="lg:hidden">
          <Select name="cor" value={cor} onChange={e => setCor(e.target.value as CorCartao)}>
            {(Object.keys(cores) as CorCartao[]).map(opcao => (
              <option key={opcao} value={opcao}>{opcao[0].toUpperCase() + opcao.slice(1)}</option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dia do fechamento"><Input name="fechamento" required type="number" min="1" max="31" placeholder="20" /></Field>
          <Field label="Dia do vencimento"><Input name="vencimento" required type="number" min="1" max="31" placeholder="27" /></Field>
        </div>
        <fieldset className="mb-5 hidden lg:block">
          <legend className="mb-2 font-semibold">Cor do cartão</legend>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(cores) as CorCartao[]).map(opcao => <label key={opcao} title={opcao} className="cursor-pointer">
              <input className="peer sr-only" type="radio" name="paleta" value={opcao} aria-label={opcao} checked={opcao === cor} onChange={() => setCor(opcao)} />
              <span className={`block size-8 rounded-full peer-checked:ring-2 peer-checked:ring-tinta peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 ${cores[opcao]}`} />
            </label>)}
          </div>
        </fieldset>
        {erro && <p role="alert" className="mb-3 text-despesa">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" className="max-lg:hidden" onClick={() => modal.current?.close()}>Cancelar</Button>
          <Button type="submit" className="max-lg:w-full">Salvar cartão</Button>
        </div>
      </form>
    </dialog>
  </>;
}
