import sql from "@/lib/db";
import { ruta } from "@/lib/api";

// Genera un link nuevo para compartir: el anterior deja de funcionar
export const POST = ruta(
  async ({ params: { id } }) => {
    const [asado] = await sql`
      UPDATE asados
      SET token_compartir = replace(gen_random_uuid()::text, '-', '')
      WHERE id = ${id}
      RETURNING token_compartir
    `;
    return Response.json(asado, { status: 200 });
  },
  { acceso: "dueno" },
);
