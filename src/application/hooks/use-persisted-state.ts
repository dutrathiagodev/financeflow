"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { criarStorageFinancas } from "@/infrastructure/storage/financas";

const duranteHidratacao = () => null;

export function usePersistedState() {
  const [storage] = useState(() => criarStorageFinancas(() => window.localStorage));
  const conta = useSyncExternalStore(storage.assinar, storage.ler, duranteHidratacao);
  useEffect(() => {
    window.addEventListener("storage", storage.sincronizar);
    storage.iniciar();
    return () => window.removeEventListener("storage", storage.sincronizar);
  }, [storage]);
  return { conta, atualizar: storage.atualizar, restaurar: storage.restaurar };
}
