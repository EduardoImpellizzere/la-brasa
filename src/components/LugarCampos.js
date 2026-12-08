import { Field, Input, Meta } from "./ui";

// Los tres campos del lugar, iguales al crear, en Editar y en la tarjeta de
// ubicación del resumen. `valores` usa las claves del formulario (lugar,
// lugarDetalle, direccion) y `onChange(campo, valor)` avisa cada cambio.
export default function LugarCampos({ valores, onChange }) {
  return (
    <>
      <Field label="Lugar:">
        <Input
          maxLength={120}
          placeholder="Ej: Casa de Edu y Lau"
          value={valores.lugar}
          onChange={(e) => onChange("lugar", e.target.value)}
        />
      </Field>

      <Field label="Detalles:">
        <Input
          maxLength={120}
          placeholder="Ej: Piso 2, Puerta 8"
          value={valores.lugarDetalle}
          onChange={(e) => onChange("lugarDetalle", e.target.value)}
        />
      </Field>

      <Field label="Dirección o link de Google Maps:">
        <Input
          maxLength={500}
          placeholder="Ej: Calle Colón 10, Valencia"
          value={valores.direccion}
          onChange={(e) => onChange("direccion", e.target.value)}
        />
        <Meta>Es lo que abre el botón &quot;Abrir en Maps&quot;.</Meta>
      </Field>
    </>
  );
}
