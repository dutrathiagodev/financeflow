import type { Metadata } from "next";
import { Investimentos } from "@/components/sections/investimentos/investimentos";
import { paginas } from "@/content/paginas";

export const metadata: Metadata = {
  title: paginas["/investimentos"].titulo,
  alternates: { canonical: "/investimentos" },
};

export default function InvestimentosPage() {
  return <Investimentos />;
}
