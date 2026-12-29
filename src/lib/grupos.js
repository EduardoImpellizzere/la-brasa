// Parejas y grupos que comparten gastos dentro de una juntada. En la base son
// los participantes con el mismo grupo_id; acá, { id, nombre, integrantes }.

const lista = new Intl.ListFormat("es", { type: "conjunction" });

// "Ana y Leo", "Ana, Leo y Sofi"
export function unirNombres(nombres) {
  return lista.format(nombres);
}

// Arma los grupos a partir de filas { nombre, grupo_id }. Con una sola persona
// no hay grupo: queda como si estuviera suelta.
export function armarGrupos(participantes) {
  const porId = new Map();
  for (const { nombre, grupo_id } of participantes) {
    if (!grupo_id) continue;
    porId.set(grupo_id, [...(porId.get(grupo_id) ?? []), nombre]);
  }

  return [...porId]
    .filter(([, integrantes]) => integrantes.length > 1)
    .map(([id, nombres]) => {
      const integrantes = nombres.sort((a, b) => a.localeCompare(b, "es"));
      return { id, nombre: unirNombres(integrantes), integrantes };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export function grupoDe(grupos, persona) {
  return grupos.find((g) => g.integrantes.includes(persona));
}

// El grupo de una persona, o la persona sola
export function nombreConGrupo(grupos, persona) {
  return grupoDe(grupos, persona)?.nombre ?? persona;
}

export function nombreQuienLleva(grupos, quien) {
  return quien ? nombreConGrupo(grupos, quien) : "Sin asignar";
}

// Todo lo que cambia grupos empieza por acá: bloquea a los participantes de la
// juntada hasta que termina la transacción, así dos pedidos a la vez no dejan
// a alguien en dos grupos ni un grupo de una sola persona.
export function bloquearParticipantes(tx, asadoId) {
  return tx`
    SELECT id, nombre, grupo_id FROM participantes
    WHERE asado_id = ${asadoId}
    ORDER BY id
    FOR UPDATE
  `;
}
