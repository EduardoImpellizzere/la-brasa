import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import sql from "@/lib/db";
import {
  COOKIE_INVITACIONES,
  getTokensInvitacion,
  sumarToken,
} from "@/lib/acceso";

// Link para compartir: guarda el token en una cookie y lleva al asado
export async function GET(_, context) {
  const { token } = await context.params;

  const [asado] = /^[0-9a-f]{32}$/.test(token)
    ? await sql`SELECT id FROM asados WHERE token_compartir = ${token}`
    : [];
  if (!asado) redirect("/?invitacion=invalida");

  const tokens = sumarToken(await getTokensInvitacion(), token);
  (await cookies()).set(COOKIE_INVITACIONES, JSON.stringify(tokens), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect(`/asado/${asado.id}`);
}
