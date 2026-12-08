// Helpers compartidos por las rutas de la API

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function esUuid(valor) {
  return typeof valor === "string" && UUID_RE.test(valor);
}

export function errorResponse(mensaje, status) {
  return Response.json({ error: mensaje }, { status });
}

export function serverError(error) {
  console.error(error);
  return errorResponse("Error inesperado, probá de nuevo", 500);
}

// Lee el body como JSON; devuelve null si no es un objeto válido
export async function leerJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    return null;
  }
}

// Envuelve un handler de ruta: valida que los params sean UUIDs (404 si no),
// parsea el body en POST/PATCH (400 si no es JSON) y atrapa errores (500).
export function ruta(handler) {
  return async (request, context) => {
    const params = (await context?.params) ?? {};
    if (Object.values(params).some((v) => !esUuid(v))) {
      return errorResponse("No encontrado", 404);
    }

    let body;
    if (request.method === "POST" || request.method === "PATCH") {
      body = await leerJson(request);
      if (!body) return errorResponse("El cuerpo tiene que ser JSON", 400);
    }

    try {
      return await handler({ params, body, request });
    } catch (error) {
      // Violación de índice único (ej: participante repetido)
      if (error.code === "23505") {
        return errorResponse("Ese nombre ya está en la lista", 409);
      }
      return serverError(error);
    }
  };
}

export async function existeAsado(sql, id) {
  const [asado] = await sql`SELECT id FROM asados WHERE id = ${id}`;
  return Boolean(asado);
}
