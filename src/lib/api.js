// Helpers compartidos por las rutas de la API

export function errorResponse(mensaje, status) {
  return Response.json({ error: mensaje }, { status });
}

export function serverError(error) {
  return errorResponse(error.message, 500);
}

export function texto(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

export function esMontoValido(valor) {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}
