import type { Metadata } from "next";
import { Cartoes } from "@/components/sections/cartoes/cartoes";
import { paginas } from "@/content/paginas";

export const metadata: Metadata = {
  title: paginas["/cartoes"].titulo,
  alternates: { canonical: "/cartoes" },
};

export default function CartoesPage() {
  return <Cartoes />;
}
