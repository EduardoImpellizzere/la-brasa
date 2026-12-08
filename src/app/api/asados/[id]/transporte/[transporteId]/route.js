import sql from "@/lib/db";
import { ROLES_TRANSPORTE, TIPOS_TRANSPORTE } from "@/lib/opciones";
import { errorResponse, serverError, texto } from "@/lib/api";

export async function PATCH(request, context) {
  const { id, transporteId } = await context.params;
  const body = await request.json();

  const nombre = texto(body.nombre);
  if (!nombre) return errorResponse("Falta el nombre", 400);
  if (!ROLES_TRANSPORTE.some((r) => r.value === body.rol)) {
    return errorResponse("Rol inválido", 400);
  }

  // Tipo y lugares solo tienen sentido para quien maneja
  let tipo_transporte = null;
  let lugares_disponibles = null;
  if (body.rol === "conductor") {
    if (!TIPOS_TRANSPORTE.some((t) => t.value === body.tipoTransporte)) {
      return errorResponse("Tipo de transporte inválido", 400);
    }
    if (
      !Number.isInteger(body.lugaresDisponibles) ||
      body.lugaresDisponibles < 0
    ) {
      return errorResponse("Lugares disponibles inválidos", 400);
    }
    tipo_transporte = body.tipoTransporte;
    lugares_disponibles = body.lugaresDisponibles;
  }

  try {
    const [transporte] = await sql`
    UPDATE transporte
    SET nombre = ${nombre}, rol = ${body.rol},
        tipo_transporte = ${tipo_transporte},
        lugares_disponibles = ${lugares_disponibles}
    WHERE id = ${transporteId} AND asado_id = ${id}
    RETURNING *
    `;

    if (!transporte) return errorResponse("Registro no encontrado", 404);
    return Response.json(transporte, { status: 200 });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_, context) {
  const { id, transporteId } = await context.params;

  try {
    const [transporte] = await sql`
    DELETE FROM transporte
    WHERE id = ${transporteId} AND asado_id = ${id}
    RETURNING id
    `;

    if (!transporte) return errorResponse("Registro no encontrado", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
