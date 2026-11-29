"use client";

import { useAccount } from "@/application/hooks/use-account";
import { Footer } from "./footer";

export function AccountFooter({ lateral = false }: { lateral?: boolean }) {
  const { restaurar } = useAccount();
  function confirmar() {
    if (window.confirm("Substituir os cartões, lançamentos, investimentos e metas deste navegador pelos dados de exemplo?")) restaurar();
  }
  return <Footer lateral={lateral} onRestaurar={confirmar} />;
}
