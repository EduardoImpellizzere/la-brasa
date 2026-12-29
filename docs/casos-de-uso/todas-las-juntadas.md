# Todas las juntadas, para el administrador

**Pedido original:** "creo que estaria bueno una opcion solo para mi, quizas un boton o lo que sea en donde pueda ver un listado o una tabla de todos los eventos creados y que pueda acceder a cualquiera, que te parece?"

**Para qué:** que el administrador encuentre y abra cualquier juntada sin tener
su link ni su dirección.

## Cómo es hoy

- El administrador ya puede gestionar cualquier juntada
  ([administrador-general.md](administrador-general.md)), pero no tiene dónde
  verlas: "Mis juntadas" muestra solo las que creó y las que abrió por link.
- Las juntadas viejas pueden no tener dueño. En ninguna pantalla se ve quién
  creó una juntada.

## Qué tiene que pasar

1. En "Mis juntadas", el administrador ve un botón "Todas las juntadas".
2. El botón abre una página con todas las juntadas de la app.
3. Toca una y entra a su resumen, con los permisos que ya tiene.
4. Desde la página puede volver a "Mis juntadas".

## Criterios de aceptación

- **CA1.** Dado el administrador en "Mis juntadas", en escritorio o en el
  celular, tenga o no juntadas propias, entonces ve el botón "Todas las
  juntadas" y lo lleva a la página. Cualquier otra persona, con o sin sesión,
  no ve el botón.
- **CA2.** Dadas juntadas creadas por distintas cuentas y otras sin dueño,
  cuando el administrador abre la página, entonces están todas, una vez cada
  una: de cualquier tipo y estado, pasadas o futuras, propias o ajenas.
- **CA3.** Cada fila muestra el nombre con el emoji de su tipo, la fecha con el
  año ("Sin fecha" si no tiene), el nombre de quien la creó y el día en que se
  creó. Si no tiene dueño, o la cuenta ya no existe, dice "Sin dueño".
- **CA4.** Las juntadas aparecen de la última creada a la más vieja.
- **CA5.** Cuando el administrador toca una juntada, aunque sea ajena y nunca
  haya abierto su link, entonces entra a su resumen y ve "Editar y compartir".
- **CA6.** Dada una cuenta no administradora (aunque organice juntadas o tenga
  links), o alguien sin sesión, cuando abre la dirección de la página, entonces
  recibe el mismo 404 que con una dirección inexistente, sin ningún dato de las
  juntadas. Lo mismo si el servidor no tiene administradores configurados.
- **CA7.** Si la lista también se puede pedir por la API, a quien no es
  administrador le responde 404 sin datos. Lo que recibe el navegador del
  administrador, por la página o por la API, no incluye emails ni los tokens de
  los links para compartir.
- **CA8.** Después de abrir la página y entrar a juntadas ajenas desde ahí,
  "Mis juntadas" y la lista actual de la API devuelven lo mismo que antes.
- **CA9.** Dado que no hay ninguna juntada, cuando el administrador abre la
  página, entonces ve "Todavía no hay juntadas" y puede volver.
- **CA10.** En un celular de 360 px de ancho, con nombres largos de juntada y
  de persona, la página no tiene scroll horizontal y se leen todos los datos de
  CA3.
- **CA11.** La sección de permisos del `README.md` cuenta que los
  administradores tienen esta página.

## Supuestos

- "Solo para mí" son las cuentas de `ADMIN_EMAILS`, con las mismas reglas de
  siempre (email verificado, sin distinguir mayúsculas).
- Va en una página aparte para que "Mis juntadas" siga siendo solo suya.
- Se ordena por creación porque el pedido habla de "eventos creados": lo nuevo
  queda arriba.
- De quien la creó se muestra solo el nombre de su cuenta: alcanza para
  reconocerla y no expone emails.
- Vale para las juntadas que ya existen, sin modificar datos cargados.

## Fuera de alcance

- Búsqueda, filtros y paginado.
- Editar o borrar desde la lista: se hace entrando a la juntada.
- Ver las cuentas registradas, estadísticas o asignar dueño a las que no tienen.
