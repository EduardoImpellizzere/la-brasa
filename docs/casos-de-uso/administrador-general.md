# Administrador en cualquier juntada

**Pedido original:** "quiero que mi usuario (<mi email>) tenga siempre los permisos de administrador en cualquier evento, por mas que me hayan invitado y fue otro quien lo creo"

**Para qué:** que Edu pueda corregir o gestionar cualquier juntada sin depender
de quien la creó.

## Cómo es hoy

- Solo quien creó la juntada puede cambiar datos y participantes, generar un
  link nuevo y borrarla. No hay otro tipo de administrador.
- Quien abrió el link ve todo y carga items, gastos y transporte, pero no ve
  "Editar y compartir" y la API le responde 403. Para el resto, la juntada no
  existe (404).
- "Mis juntadas" muestra las que creó la cuenta y las que se abrieron por link
  en ese navegador; estas últimas con la etiqueta "Compartido".

## Qué tiene que pasar

1. En la configuración del servidor se indica el email de una o más cuentas
   administradoras. Esos emails nunca se escriben en el repositorio, que es
   público.
2. Esa persona entra con Google, como siempre.
3. En cualquier juntada que abra, la haya creado quien la haya creado, puede
   hacer lo mismo que quien la organiza, desde la app y desde la API.
4. Quien creó la juntada la sigue teniendo a su nombre, con sus mismos permisos.

## Criterios de aceptación

- **CA1.** Dada una juntada creada por otra cuenta, cuando el administrador la
  abre (con el link para compartir o directo por su dirección, sin haber sido
  invitado), entonces ve "Editar y compartir" en el menú de escritorio y en el
  del celular, puede editar la ubicación y agregar participantes desde el
  resumen, y la página de edición carga.
- **CA2.** Dada esa juntada, cuando el administrador cambia los datos, agrega,
  renombra o saca un participante, genera un link nuevo o la borra, entonces la
  acción funciona en la app y en la API, con las mismas validaciones que tiene
  quien organiza (por ejemplo, no se puede sacar a quien tiene gastos).
- **CA3.** Dada una juntada editada por el administrador, cuando entra quien la
  creó, entonces la sigue viendo como propia, sin "Compartido", y puede hacer
  todo lo que podía antes.
- **CA4.** Dada una cuenta no administradora, o alguien sin sesión (aunque sea
  en un navegador donde antes entró el administrador y salió), cuando intenta
  una de las acciones de CA2 en una juntada ajena, entonces recibe 403 si tiene
  el link y 404 si no, y la juntada no cambia.
- **CA5.** Dado un email configurado, cuando entra una cuenta con ese email
  escrito con otras mayúsculas, entonces es administradora. Si la cuenta no
  tiene el email verificado, no lo es.
- **CA6.** Dado un servidor sin administradores configurados, o con el valor
  vacío, cuando se usa la app, entonces nadie es administrador y todo funciona
  como hoy.
- **CA7.** Dado el administrador en "Mis juntadas", cuando mira la lista,
  entonces ve las que creó y las que abrió por link en ese navegador, estas
  últimas con "Compartido". Las ajenas que no abrió por link no aparecen, ni en
  la app ni en la lista de la API.
- **CA8.** Dada una juntada ajena que el administrador tiene en "Mis juntadas",
  cuando él mismo genera un link nuevo, entonces la juntada sigue en su lista y
  el link anterior deja de funcionar para los demás.
- **CA9.** El archivo de ejemplo de configuración y el `README.md` explican
  cómo definir administradores, con un email ficticio. Ningún archivo del
  repositorio contiene un email real de administrador.

## Supuestos

- "Cualquier evento" incluye las juntadas a las que no lo invitaron, pero no se
  listan ahí: "Mis juntadas" sigue siendo suya y no se llena con las de otros.
  Para encontrarlas está la página de
  [todas-las-juntadas.md](todas-las-juntadas.md).
- "Compartido" se mantiene en las que creó otro: indica de quién es la juntada,
  no qué permisos hay.
- Alcanza con los permisos: no se agrega ninguna marca de "administrador" ni se
  avisa a quien creó la juntada.
- Vale para todos los tipos de juntada y para las que ya existen, incluidas las
  viejas que no tienen dueño. No hay que modificar datos cargados.
- Si quien organiza genera un link nuevo, la juntada sale de la lista del
  administrador, como le pasa hoy a cualquier invitado; por su dirección la
  sigue abriendo con todos los permisos.

## Fuera de alcance

- Una pantalla para ver todas las juntadas: se especifica en
  [todas-las-juntadas.md](todas-las-juntadas.md).
- Una pantalla para nombrar administradores.
- Pasar una juntada a nombre de otra cuenta.
- Que quien organiza nombre administradores en su propia juntada.
- Parejas y grupos en los gastos: se especifica aparte.
