import { notFound } from "next/navigation";
import { getAsado } from "@/lib/data";
import { tieneCarne } from "@/lib/tipos";

// Calculadora y guía de cortes: solo para los tipos de juntada con carne.
// El grupo (carne) no cambia las URLs.
export default async function Layout({ children, params }) {
  const { id } = await params;
  const asado = await getAsado(id);
  if (!asado || !tieneCarne(asado)) notFound();
  return children;
}
