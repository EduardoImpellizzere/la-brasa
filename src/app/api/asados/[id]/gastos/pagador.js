import { errorResponse } from "@/lib/api";

// Un gasto a nombre de alguien que no participa suma al total pero no se le
// acredita a nadie, y esa plata se pierde en las deudas. Devuelve { nombre }
// tal como está en la lista (sin importar mayúsculas), o { respuesta } con el
// error. FOR SHARE: que no lo renombren ni lo saquen hasta guardar el gasto.
export async function buscarPagador(tx, asadoId, quien) {
  const [participante] = await tx`
    SELECT nombre FROM participantes
    WHERE asado_id = ${asadoId} AND LOWER(nombre) = LOWER(${quien})
    FOR SHARE
  `;
  if (participante) return { nombre: participante.nombre };
  return {
    respuesta: errorResponse(
      `${quien} no está en la lista de participantes`,
      400,
    ),
  };
}
