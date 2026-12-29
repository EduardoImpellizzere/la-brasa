CREATE TABLE
    IF NOT EXISTS asados (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
        nombre TEXT NOT NULL,
        fecha TEXT,
        hora TEXT,
        lugar TEXT,
        estado TEXT DEFAULT 'planeado',
        creado_en TIMESTAMP DEFAULT NOW ()
    );

CREATE TABLE
    IF NOT EXISTS participantes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
        asado_id UUID REFERENCES asados (id),
        nombre TEXT NOT NULL
    );

CREATE TABLE
    IF NOT EXISTS items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
        asado_id UUID REFERENCES asados (id),
        nombre TEXT NOT NULL,
        quien TEXT,
        estado TEXT DEFAULT 'pendiente',
        creado_en TIMESTAMP DEFAULT NOW ()
    );

CREATE TABLE
    IF NOT EXISTS gastos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
        asado_id UUID REFERENCES asados (id),
        quien TEXT NOT NULL,
        descripcion TEXT,
        monto NUMERIC NOT NULL,
        creado_en TIMESTAMP DEFAULT NOW ()
    );

CREATE TABLE
    IF NOT EXISTS transporte (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
        asado_id UUID REFERENCES asados (id),
        nombre TEXT NOT NULL,
        rol TEXT NOT NULL,
        tipo_transporte TEXT,
        lugares_disponibles INTEGER,
        creado_en TIMESTAMP DEFAULT NOW ()
    );

-- Un mismo nombre no puede repetirse dentro de un asado (sin importar mayúsculas)
CREATE UNIQUE INDEX IF NOT EXISTS participantes_asado_nombre_unico
    ON participantes (asado_id, LOWER(nombre));


-- Usuarios: cada asado tiene un dueño (id de la tabla "user" de Better Auth)
-- y un token secreto para compartirlo por link sin necesidad de cuenta.
ALTER TABLE asados ADD COLUMN IF NOT EXISTS creado_por TEXT;

ALTER TABLE asados ADD COLUMN IF NOT EXISTS token_compartir TEXT
    NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', '');

CREATE INDEX IF NOT EXISTS asados_creado_por ON asados (creado_por);

CREATE UNIQUE INDEX IF NOT EXISTS asados_token_compartir_unico
    ON asados (token_compartir);

-- Tipo de juntada: decide qué se muestra (calculadora de carne, cortes...).
-- Los que ya existían eran todos asados.
ALTER TABLE asados ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL DEFAULT 'asado';

-- Lugar en tres partes: nombre (lugar, ej "Casa de Edu y Lau"), detalles
-- (piso, puerta...) y dirección o link de Google Maps, que es lo que usa el
-- botón "Abrir en Maps". Los que ya existían tenían la dirección en "lugar":
-- se copia una sola vez (las filas nuevas guardan '' y no NULL).
ALTER TABLE asados ADD COLUMN IF NOT EXISTS lugar_detalle TEXT;
ALTER TABLE asados ADD COLUMN IF NOT EXISTS direccion TEXT;
UPDATE asados SET direccion = lugar
  WHERE direccion IS NULL AND COALESCE(lugar, '') <> '';

-- Parejas y grupos que comparten gastos: los participantes con el mismo
-- grupo_id forman un grupo. NULL = va por su cuenta, como todos los que ya
-- existían. Un grupo_id que quedó en una sola persona no cuenta como grupo.
ALTER TABLE participantes ADD COLUMN IF NOT EXISTS grupo_id UUID;
