// Helpers compartidos por las rutas de la API

import { esUuid } from "./ids";
import { getAcceso, getUsuario } from "./acceso";

export { esUuid };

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

// Envuelve un handler de ruta:
// - params que no son UUID → 404
// - body JSON en POST/PATCH (400 si no lo es)
// - permisos según `acceso`:
//     "usuario"  → tiene que estar logueado (401 si no)
//     "invitado" → dueño del asado, administrador o invitado por link
//                  (404 si no)
//     "dueno"    → solo el dueño o un administrador (403 para invitados, 404
//                  para el resto)
// - errores inesperados → 500 genérico (y el detalle en el log del server)
export function ruta(handler, { acceso = "invitado" } = {}) {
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
      const usuario = await getUsuario();

      if (acceso === "usuario" && !usuario) {
        return errorResponse("Tenés que entrar con Google", 401);
      }

      let rol = null;
      if (acceso === "invitado" || acceso === "dueno") {
        rol = await getAcceso(params.id);
        if (!rol) return errorResponse("No encontrado", 404);
        if (acceso === "dueno" && rol !== "dueno") {
          return errorResponse(
            "Solo quien organiza la juntada puede hacer esto",
            403,
          );
        }
      }

      return await handler({ params, body, request, usuario, rol });
    } catch (error) {
      // Violación de índice único (ej: participante repetido)
      if (error.code === "23505") {
        return errorResponse("Ese nombre ya está en la lista", 409);
      }
      return serverError(error);
    }
  };
}
