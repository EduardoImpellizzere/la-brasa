export function formatearFecha(fecha) {
  const date = new Date(fecha + "T00:00:00");
  const resultado = date.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return resultado
    .split(" ")
    .map((word) =>
      word === "de" ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

// Corta y con año, para listas que mezclan años: "5 dic 2026"
export function formatearFechaConAnio(fecha) {
  return new Date(fecha + "T00:00:00")
    .toLocaleDateString("es-AR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replaceAll(" de ", " ");
}

// true si la fecha (YYYY-MM-DD) ya pasó, comparando contra hoy en hora local
export function esFechaPasada(fecha) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return new Date(fecha + "T00:00:00") < hoy;
}
