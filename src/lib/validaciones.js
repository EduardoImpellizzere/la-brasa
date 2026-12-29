// Validaciones compartidas por las rutas de creación y edición.
// Cada función devuelve { datos } listos para guardar, o { error }.
// Con parcial = true solo se validan los campos presentes (para PATCH).

import {
  ESTADOS_ASADO,
  ESTADOS_ITEM,
  ROLES_TRANSPORTE,
  TIPOS_TRANSPORTE,
} from "./opciones";
import { TIPOS_JUNTADA } from "./tipos";
import { esUuid } from "./ids";

const MAX_TEXTO = 120;

export function texto(valor) {
  return typeof valor === "string" ? valor.trim().replace(/\s+/g, " ") : "";
}

function esOpcion(lista, valor) {
  return lista.some((o) => o.value === valor);
}

function textoObligatorio(valor, campo) {
  const limpio = texto(valor);
  if (!limpio) return { error: `Falta ${campo}` };
  if (limpio.length > MAX_TEXTO) {
    return {
      error: `${campo[0].toUpperCase()}${campo.slice(1)} es demasiado largo (máx. ${MAX_TEXTO})`,
    };
  }
  return { valor: limpio };
}

function presente(body, campo, parcial) {
  return !parcial || campo in body;
}

export function validarNombrePersona(valor) {
  return textoObligatorio(valor, "el nombre");
}

// Limpia la lista de participantes: sin vacíos ni repetidos (sin importar mayúsculas)
export function limpiarParticipantes(lista) {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set();
  const resultado = [];
  for (const nombre of lista.map(texto)) {
    const clave = nombre.toLowerCase();
    if (nombre && !vistos.has(clave)) {
      vistos.add(clave);
      resultado.push(nombre);
    }
  }
  return resultado;
}

// Ids de los participantes que forman un grupo, sin repetir
export function validarGrupo(body) {
  const lista = body.participantes;
  if (!Array.isArray(lista) || !lista.every(esUuid)) {
    return { error: "Participantes inválidos" };
  }
  const participantes = [...new Set(lista.map((id) => id.toLowerCase()))];
  if (participantes.length < 2) {
    return { error: "Elegí al menos dos personas para armar un grupo" };
  }
  return { datos: { participantes } };
}

const MAX_DIRECCION = 500;

// Dirección escrita o link de Google Maps. Si parece un link tiene que ser
// http(s) de verdad: se usa como href del botón "Abrir en Maps".
function validarDireccion(valor) {
  const limpio = texto(valor);
  if (limpio.length > MAX_DIRECCION) {
    return { error: `La dirección es demasiado larga (máx. ${MAX_DIRECCION})` };
  }
  if (/^https?:\/\//i.test(limpio)) {
    try {
      new URL(limpio);
    } catch {
      return { error: "El link de la dirección no es válido" };
    }
  }
  return { valor: limpio };
}

// Con parcial = true (PATCH) se valida solo lo que viene, así la tarjeta de
// ubicación del resumen puede guardar el lugar sin mandar el resto
export function validarAsado(body, parcial = false) {
  const datos = {};

  if (presente(body, "nombre", parcial)) {
    const nombre = textoObligatorio(body.nombre, "la ocasión");
    if (nombre.error) return nombre;
    datos.nombre = nombre.valor;
  }
  if (presente(body, "fecha", parcial)) {
    const fecha = texto(body.fecha);
    if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      return { error: "Fecha inválida" };
    }
    datos.fecha = fecha;
  }
  if (presente(body, "hora", parcial)) {
    const hora = texto(body.hora);
    if (hora && !/^\d{2}:\d{2}$/.test(hora)) {
      return { error: "Hora inválida" };
    }
    datos.hora = hora;
  }
  if (presente(body, "estado", parcial)) {
    const estado = body.estado ?? ESTADOS_ASADO[0].value;
    if (!esOpcion(ESTADOS_ASADO, estado)) return { error: "Estado inválido" };
    datos.estado = estado;
  }
  if (presente(body, "tipo", parcial)) {
    const tipo = body.tipo ?? TIPOS_JUNTADA[0].value;
    if (!esOpcion(TIPOS_JUNTADA, tipo)) {
      return { error: "Tipo de juntada inválido" };
    }
    datos.tipo = tipo;
  }
  if (presente(body, "lugar", parcial)) {
    datos.lugar = texto(body.lugar).slice(0, MAX_TEXTO);
  }
  if (presente(body, "lugarDetalle", parcial)) {
    datos.lugar_detalle = texto(body.lugarDetalle).slice(0, MAX_TEXTO);
  }
  if (presente(body, "direccion", parcial)) {
    const direccion = validarDireccion(body.direccion);
    if (direccion.error) return direccion;
    datos.direccion = direccion.valor;
  }

  if (Object.keys(datos).length === 0) {
    return { error: "No hay nada para guardar" };
  }
  return { datos };
}

export function validarItem(body, parcial = false) {
  const datos = {};

  if (presente(body, "nombre", parcial)) {
    const nombre = textoObligatorio(body.nombre, "qué hay que llevar");
    if (nombre.error) return nombre;
    datos.nombre = nombre.valor;
  }
  if (presente(body, "quien", parcial)) {
    datos.quien = texto(body.quien) || null;
  }
  if (presente(body, "estado", parcial)) {
    const estado = body.estado ?? ESTADOS_ITEM[0].value;
    if (!esOpcion(ESTADOS_ITEM, estado)) return { error: "Estado inválido" };
    datos.estado = estado;
  }

  if (Object.keys(datos).length === 0) {
    return { error: "No hay nada para actualizar" };
  }
  return { datos };
}

export function validarGasto(body, parcial = false) {
  const datos = {};

  if (presente(body, "quien", parcial)) {
    const quien = textoObligatorio(body.quien, "quién pagó");
    if (quien.error) return quien;
    datos.quien = quien.valor;
  }
  if (presente(body, "descripcion", parcial)) {
    datos.descripcion = texto(body.descripcion).slice(0, MAX_TEXTO);
  }
  if (presente(body, "monto", parcial)) {
    const monto = body.monto;
    if (typeof monto !== "number" || !Number.isFinite(monto) || monto <= 0) {
      return { error: "El monto tiene que ser mayor a 0" };
    }
    datos.monto = Math.round(monto * 100) / 100;
  }

  if (Object.keys(datos).length === 0) {
    return { error: "No hay nada para actualizar" };
  }
  return { datos };
}

export function validarTransporte(body) {
  const nombre = textoObligatorio(body.nombre, "quién");
  if (nombre.error) return nombre;
  if (!esOpcion(ROLES_TRANSPORTE, body.rol)) return { error: "Rol inválido" };

  // Tipo y lugares solo tienen sentido para quien maneja
  let tipo_transporte = null;
  let lugares_disponibles = null;
  if (body.rol === "conductor") {
    if (!esOpcion(TIPOS_TRANSPORTE, body.tipoTransporte)) {
      return { error: "Tipo de transporte inválido" };
    }
    const lugares = body.lugaresDisponibles;
    if (!Number.isInteger(lugares) || lugares < 0 || lugares > 50) {
      return { error: "Lugares disponibles inválidos" };
    }
    tipo_transporte = body.tipoTransporte;
    lugares_disponibles = lugares;
  }

  return {
    datos: {
      nombre: nombre.valor,
      rol: body.rol,
      tipo_transporte,
      lugares_disponibles,
    },
  };
}
