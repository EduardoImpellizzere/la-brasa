import sql from "@/lib/db";
import { ruta } from "@/lib/api";
import { getTokensInvitacion, guardarTokens } from "@/lib/acceso";

// Genera un link nuevo para compartir: el anterior deja de funcionar
export const POST = ruta(
  async ({ params: { id } }) => {
    const [{ anterior, token_compartir }] = await sql`
      WITH previo AS (
        SELECT id, token_compartir FROM asados WHERE id = ${id} FOR UPDATE
      )
      UPDATE asados a
      SET token_compartir = replace(gen_random_uuid()::text, '-', '')
      FROM previo
      WHERE a.id = previo.id
      RETURNING previo.token_compartir AS anterior, a.token_compartir
    `;

    // Si quien lo genera había entrado por el link, no pierde la juntada
    const tokens = await getTokensInvitacion();
    if (tokens.includes(anterior)) {
      await guardarTokens(
        tokens.map((t) => (t === anterior ? token_compartir : t)),
      );
    }
    return Response.json({ token_compartir }, { status: 200 });
  },
  { acceso: "dueno" },
);
