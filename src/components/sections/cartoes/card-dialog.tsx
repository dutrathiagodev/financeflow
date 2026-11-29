"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import type { Cartao, CorCartao } from "@/domain/account/types";
import { novoId } from "@/domain/shared/id";
import { lerValor } from "@/domain/shared/money";

const cores: Record<CorCartao, string> = {
  roxo: "bg-cartao-roxo", laranja: "bg-cartao-laranja", verde: "bg-cartao-verde",
  azul: "bg-cartao-azul", vermelho: "bg-cartao-vermelho", grafite: "bg-cartao-grafite",
};

export function CardDialog({ onSalvar }: { onSalvar: (c: Cartao) => void }) {
  const modal = useRef<HTMLDialogElement>(null);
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
    onSalvar({ id: novoId(), nome, limite, cor: dados.get("cor") as CorCartao,
      fechamentoDia: Number(dados.get("fechamento")), vencimentoDia: Number(dados.get("vencimento")) });
    modal.current?.close();
  }

  return <>
    <Button onClick={() => modal.current?.showModal()}><span aria-hidden="true">＋</span> Novo cartão</Button>
    <dialog ref={modal} aria-labelledby="novo-cartao-titulo"
      onClose={() => { modal.current?.querySelector("form")?.reset(); setErro(""); }}
      className="fixed m-auto w-[min(92vw,440px)] rounded-base border border-regua-forte bg-painel p-6 text-tinta backdrop:bg-black/50">
      <h2 id="novo-cartao-titulo" className="mb-5 font-display text-xl font-bold">Novo cartão</h2>
      <form onSubmit={salvar}>
        <Field label="Nome do cartão"><Input name="nome" required maxLength={60} placeholder="Ex.: Nubank" /></Field>
        <Field label="Limite (R$)"><Input name="limite" required inputMode="decimal" placeholder="0,00" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dia do fechamento"><Input name="fechamento" required type="number" min="1" max="31" placeholder="20" /></Field>
          <Field label="Dia do vencimento"><Input name="vencimento" required type="number" min="1" max="31" placeholder="27" /></Field>
        </div>
        <fieldset className="mb-5">
          <legend className="mb-2 font-semibold">Cor do cartão</legend>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(cores) as CorCartao[]).map(cor => <label key={cor} title={cor} className="cursor-pointer">
              <input className="peer sr-only" type="radio" name="cor" value={cor} aria-label={cor} defaultChecked={cor === "roxo"} />
              <span className={`block size-8 rounded-full peer-checked:ring-2 peer-checked:ring-tinta peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 ${cores[cor]}`} />
            </label>)}
          </div>
        </fieldset>
        {erro && <p role="alert" className="mb-3 text-despesa">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => modal.current?.close()}>Cancelar</Button>
          <Button type="submit">Salvar cartão</Button>
        </div>
      </form>
    </dialog>
  </>;
}
