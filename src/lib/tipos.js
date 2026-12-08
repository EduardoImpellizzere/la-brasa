// Tipos de juntada. Cada uno dice qué partes de la app muestra: las páginas
// preguntan por la parte (tieneCarne), no por el tipo, así que sumar un tipo
// nuevo es agregar una línea acá.

export const TIPOS_JUNTADA = [
  { value: "asado", label: "Asado", emoji: "🔥", carne: true },
  { value: "comida", label: "Comida", emoji: "🍝" },
  { value: "cumple", label: "Cumpleaños", emoji: "🎂" },
  { value: "otra", label: "Otra", emoji: "🎉" },
];

export function getTipo(valor) {
  return TIPOS_JUNTADA.find((t) => t.value === valor) ?? TIPOS_JUNTADA[0];
}

// Calculadora de carne, guía de cortes y kg en el resumen
export function tieneCarne(asado) {
  return Boolean(getTipo(asado?.tipo).carne);
}

const PALABRAS_ASADO = {
  nombre: "asado",
  el: "el asado",
  este: "Este asado",
  proximo: "Próximo asado",
  pasado: "Asado pasado",
  cancelado: "Asado cancelado",
};

const PALABRAS_JUNTADA = {
  nombre: "juntada",
  el: "la juntada",
  este: "Esta juntada",
  proximo: "Próxima juntada",
  pasado: "Juntada pasada",
  cancelado: "Juntada cancelada",
};

// Cómo se nombra en los textos: "asado" si lo es, "juntada" para el resto
export function palabras(asado) {
  return asado?.tipo === "asado" || !asado?.tipo
    ? PALABRAS_ASADO
    : PALABRAS_JUNTADA;
}
