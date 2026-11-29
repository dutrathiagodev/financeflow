import type { Metadata } from "next";
import { Planilha } from "@/components/sections/planilha/planilha";
import { paginas } from "@/content/paginas";

export const metadata: Metadata = {
  title: paginas["/planilha"].titulo,
  alternates: { canonical: "/planilha" },
};

export default function PlanilhaPage() {
  return <Planilha />;
}
