// El lugar de una juntada tiene tres partes:
//   lugar          nombre para mostrar ("Casa de Edu y Lau")
//   lugar_detalle  piso, puerta, timbre...
//   direccion      dirección escrita o link de Google Maps: es lo único que
//                  usa el botón "Abrir en Maps"

export function esLink(direccion) {
  return /^https?:\/\//i.test(direccion?.trim() ?? "");
}

// Link pegado → se usa tal cual. Dirección escrita → búsqueda en Google Maps
// (en el celu abre la app).
export function linkMaps(direccion) {
  const d = direccion?.trim();
  if (!d) return null;
  if (esLink(d)) return d;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d)}`;
}

// Cómo se nombra el lugar en una línea (encabezado, tarjeta de la home):
// el nombre, o si no hay, la dirección escrita (un link no dice nada)
export function nombreLugar(asado) {
  const nombre = asado?.lugar?.trim();
  if (nombre) return nombre;
  const direccion = asado?.direccion?.trim();
  return direccion && !esLink(direccion) ? direccion : "";
}
