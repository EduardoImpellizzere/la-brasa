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

// true si la fecha (YYYY-MM-DD) ya pasó, comparando contra hoy en hora local
export function esFechaPasada(fecha) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return new Date(fecha + "T00:00:00") < hoy;
}
