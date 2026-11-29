"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { parseTema } from "@/domain/account/parse";
import { ATRIBUTO_DO_TEMA, CHAVE_DO_TEMA, TEMAS } from "@/lib/theme";

/**
 * O storage e dado externo e nao confiavel: se alguem gravar outra coisa em `financeflow:tema`,
 * usa a preferência atual do sistema para corrigir a escolha inválida.
 */
function GuardaDoTema() {
  const { theme, setTheme } = useTheme();
  useEffect(() => {
    if (theme !== undefined && theme !== "system" && !parseTema(theme)) {
      setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    }
  }, [theme, setTheme]);
  return null;
}

/**
 * Tema claro/escuro. A biblioteca injeta o script inline que aplica data-tema no <html> antes
 * da hidratacao (sem piscar), guarda a escolha em `financeflow:tema` e, na primeira visita,
 * segue prefers-color-scheme, como a plataforma exemplo.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute={ATRIBUTO_DO_TEMA}
      storageKey={CHAVE_DO_TEMA}
      themes={[...TEMAS]}
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <GuardaDoTema />
      {children}
    </NextThemesProvider>
  );
}
