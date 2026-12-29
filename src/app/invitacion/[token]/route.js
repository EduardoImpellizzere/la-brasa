import { redirect } from "next/navigation";
import sql from "@/lib/db";
import { getTokensInvitacion, guardarTokens, sumarToken } from "@/lib/acceso";

// Link para compartir: guarda el token en una cookie y lleva al asado
export async function GET(_, context) {
  const { token } = await context.params;

  const [asado] = /^[0-9a-f]{32}$/.test(token)
    ? await sql`SELECT id FROM asados WHERE token_compartir = ${token}`
    : [];
  if (!asado) redirect("/?invitacion=invalida");

  await guardarTokens(sumarToken(await getTokensInvitacion(), token));

  redirect(`/asado/${asado.id}`);
}
