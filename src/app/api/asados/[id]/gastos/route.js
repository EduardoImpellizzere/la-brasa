import sql from "@/lib/db";
import { errorResponse, existeAsado, ruta } from "@/lib/api";
import { validarGasto } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarGasto(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(sql, id))) {
    return errorResponse("Asado no encontrado", 404);
  }

  const [gasto] = await sql`
    INSERT INTO gastos ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(gasto, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  const expenses = await sql`
    SELECT * FROM gastos WHERE asado_id = ${id} ORDER BY creado_en
  `;
  const [{ count }] = await sql`
    SELECT COUNT(*) FROM participantes WHERE asado_id = ${id}
  `;

  const totalCost = expenses.reduce((total, e) => total + Number(e.monto), 0);
  const sharePerPerson = count > 0 ? totalCost / Number(count) : 0;

  return Response.json(
    { expenses, summary: { totalCost, sharePerPerson } },
    { status: 200 },
  );
});
