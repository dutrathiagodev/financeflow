"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Largura atual de um elemento, atualizada quando ele muda de tamanho (girar o celular, abrir a
 * gaveta, redimensionar a janela). Antes de medir devolve `inicial`, o mesmo valor no servidor e
 * no primeiro desenho do navegador, para a hidratacao nao divergir.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>, inicial: number): number {
  const [largura, setLargura] = useState(inicial);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || typeof ResizeObserver === "undefined") return;
    // O observador avisa logo ao comecar a observar, entao nao ha medida manual aqui.
    const observador = new ResizeObserver(([entrada]) => {
      const nova = Math.round(entrada.contentRect.width);
      if (nova > 0) setLargura(nova);
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [ref]);

  return largura;
}
