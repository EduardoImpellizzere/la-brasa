import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { limpiarParticipantes, validarAsado } from "@/lib/validaciones";

export const POST = ruta(async ({ body }) => {
  const { datos, error } = validarAsado(body);
  if (error) return errorResponse(error, 400);
  const participantes = limpiarParticipantes(body.participantes);

  const asado = await sql.begin(async (tx) => {
    const [nuevo] = await tx`INSERT INTO asados ${tx(datos)} RETURNING *`;
    if (participantes.length > 0) {
      await tx`
        INSERT INTO participantes ${tx(
          participantes.map((nombre) => ({ asado_id: nuevo.id, nombre })),
        )}
      `;
    }
    return nuevo;
  });

  return Response.json(asado, { status: 201 });
});

export const GET = ruta(async () => {
  const asados = await sql`
    SELECT a.*,
      (SELECT COUNT(*) FROM participantes p WHERE p.asado_id = a.id)::int
        AS total_participantes
    FROM asados a
    ORDER BY a.creado_en DESC
  `;
  return Response.json(asados, { status: 200 });
});
