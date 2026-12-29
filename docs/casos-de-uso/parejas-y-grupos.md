# Parejas y grupos que comparten gastos

**Pedido (resumido):** en los gastos, y quizás también en las cosas que lleva cada uno, tener en cuenta a los grupos o parejas que comparten gastos: es indistinto a cuál de los dos se le devuelve, y no se deben dinero entre ellos.

**Para qué:** que quienes comparten plata (una pareja, una familia) aparezcan en las cuentas como una sola parte: sin deudas entre ellos y con un único saldo frente al resto.

## Cómo es hoy

- **Gastos** divide el total en partes iguales entre todos los participantes y salda persona por persona. Si en una pareja pagó uno solo, el otro figura debiéndole.
- La cuota por persona se redondea a centavos antes de saldar, así que pueden quedar centavos sin repartir.
- La app no registra devoluciones: "Quién le debe a quién" solo muestra lo que falta saldar según los gastos cargados.
- La API acepta un gasto a nombre de alguien que no es participante (o escrito con otras mayúsculas: "leo" por "Leo"). Ese monto suma al total y a la cuota, pero nadie queda como acreedor: con Ana, Leo y Sofi, si Leo pagó 60 € y "Pedro", que no está, 30 €, solo se ve "Ana → Leo 30 €" y los 30 € que pone Sofi no figuran. El formulario solo deja elegir participantes, así que desde la pantalla no pasa.
- Cada item tiene una sola persona asignada, o ninguna. En el Resumen, bajo cada participante se lee "Lleva: ..." con sus items.
- Los participantes son nombres dentro de una juntada, sin cuenta asociada ni relación con otras juntadas. Se administran en "Editar y compartir".
- Renombrar a alguien actualiza sus items, gastos y transporte. No se puede sacar a quien tiene gastos; si no tiene, sus items quedan sin asignar y se borra su transporte.

## Qué tiene que pasar

**Armar y deshacer.** En "Editar y compartir", junto a los participantes, quien puede editar participantes elige dos o más personas y las guarda como grupo. Ahí mismo ve los grupos armados y puede deshacerlos, con confirmación. Para cambiar los integrantes, lo deshace y lo arma de nuevo.

**Reglas.** Un grupo tiene al menos dos personas, sin máximo. Cada persona está como mucho en un grupo. Los grupos valen solo en esa juntada, de cualquier tipo.

**Nombre.** No se escribe: son los integrantes en orden alfabético, "Ana y Leo" o "Ana, Leo y Sofi".

**Gastos.** Se siguen cargando a nombre de la persona que pagó, y en la lista se leen a nombre del grupo. En "Quién le debe a quién" el grupo aparece como una sola parte, con su nombre; así se ve que da igual a cuál de sus integrantes se le paga. Su saldo es la suma de los saldos de sus integrantes: lo que pagaron entre todos menos una cuota por cada uno.

**Quién lleva qué.** El item se sigue asignando a una persona. Donde se lee quién lo lleva, si está en un grupo se muestra el nombre del grupo. En la lista de participantes del Resumen, cada integrante muestra los items de todo el grupo.

## Criterios de aceptación

Salvo que se indique otra cosa, la juntada de ejemplo tiene a Ana, Leo, Juan y Sofi, y el grupo es "Ana y Leo".

### Grupos y permisos

- **CA1.** Dado quien puede editar participantes, cuando elige a Ana y Leo y guarda el grupo, entonces en "Editar y compartir" se ve "Ana y Leo", y sigue ahí al recargar.
- **CA2.** Dado el grupo "Ana y Leo", cuando se lo deshace y se confirma, entonces deja de verse, los dos siguen como participantes con sus items, gastos y transporte, y las cuentas vuelven a ser por persona. Si se cancela la confirmación, no cambia nada.
- **CA3.** Cuando se intenta guardar un grupo con menos de dos personas distintas, con alguien que ya está en otro grupo o con alguien que no es participante de esa juntada, entonces la API lo rechaza con un error 4xx y un mensaje, y no se guarda nada. En la pantalla, si el guardado falla, se lee el mensaje.
- **CA4.** Dado un invitado con link que no puede editar participantes, cuando intenta armar o deshacer un grupo por la API, entonces recibe 403; alguien sin acceso a la juntada recibe 404. En ningún caso cambia algo. El invitado sí ve los grupos reflejados en Gastos, "Quién lleva qué" y Resumen.
- **CA5.** Dada una juntada con menos de dos personas sin grupo, cuando se abre "Editar y compartir", entonces no se puede armar un grupo nuevo y los existentes se siguen pudiendo deshacer.

### Cuentas

- **CA6.** Dado que Leo pagó 90 € y Juan 30 € (total 120 €, cuota 30 €), entonces "Quién le debe a quién" muestra:

  | Sin grupo | Con el grupo "Ana y Leo" |
  | --- | --- |
  | Ana → Leo 30 € | (no aparece) |
  | Sofi → Leo 30 € | Sofi → Ana y Leo 30 € |

- **CA7.** Dado el mismo grupo, cuando los 90 € los pagaron 60 € Leo y 30 € Ana, o los 90 € Ana, entonces el resultado es el mismo que en CA6 con grupo.
- **CA8.** Dado que Juan pagó los 120 €, entonces se lee "Ana y Leo → Juan 60 €" y "Sofi → Juan 30 €": la pareja paga por dos.
- **CA9.** Dada una juntada de Ana, Leo y Juan, con el grupo "Ana y Leo", donde Juan pagó 100 €, entonces se lee "Ana y Leo → Juan 66,66 €": el doble de los 33,33 € que hoy debe cada uno.
- **CA10.** Dado un grupo cuyo saldo es cero, o una juntada con todos en el mismo grupo, entonces ese grupo no aparece en "Quién le debe a quién".
- **CA11.** Dada una juntada sin grupos, incluidas todas las que ya existen, entonces "Quién le debe a quién" muestra las mismas filas y montos que antes de este cambio, y no hay que cargar nada para seguir usándola.
- **CA12.** Dado un grupo, entonces en "Gastos cargados" cada gasto de un integrante se lee a nombre del grupo, igual que en "Quién lleva qué"; al editarlo, la persona elegida sigue siendo quien pagó. "Personas anotadas", "Gasto por persona" y los kg de carne no cambian.
- **CA20.** Dado un gasto a nombre de alguien que no es participante, cuando hay grupos, entonces Gastos abre sin error, ningún monto se muestra como "NaN", y ese gasto no se le acredita a ningún grupo. El saldo del grupo sigue siendo la suma de los saldos que hoy tienen sus integrantes.

### Quién lleva qué

- **CA13.** Dado el item "Carbón" asignado a Leo, entonces en la página "Quién lleva qué" y en esa sección del Resumen se lee "Ana y Leo". Al editar el item, la persona elegida sigue siendo Leo. Los items sin asignar o de alguien sin grupo se ven como hoy.
- **CA14.** Dado "Carbón" asignado a Leo y "Vino" a Ana, entonces en los participantes del Resumen la fila de Leo dice "Lleva con Ana:" y la de Ana "Lleva con Leo:", las dos seguidas de ambos items. Si nadie del grupo lleva nada, las dos dicen "Todavía no lleva nada".

### Cambios en los participantes

- **CA15.** Cuando se renombra a Leo como "Leonardo", entonces el grupo pasa a llamarse "Ana y Leonardo" en todos lados, y los montos no cambian.
- **CA16.** Cuando se saca a alguien sin gastos de un grupo de tres o más, entonces el grupo sigue con el resto. Si era de dos, el grupo se deshace y quien queda aparece solo, disponible para otro grupo. Sus items y su transporte se tratan como hoy.
- **CA17.** Cuando se intenta sacar a un integrante con gastos cargados, entonces se rechaza con el mismo mensaje que hoy y el grupo no cambia.
- **CA18.** Cuando se borra una juntada con grupos, entonces se borra completa, sin error.

### Celular

- **CA19.** En una pantalla de 360 px de ancho, con un grupo de cuatro personas, se puede armar y deshacer el grupo, y leer su nombre completo y el monto en Gastos, sin scroll horizontal.

## Supuestos

- **La pareja paga por dos.** El pedido no lo dice. Se mantiene el reparto por persona de hoy, para que armar un grupo no cambie lo que pagan los demás.
- **El grupo se salda como una unidad.** Sale directo del pedido.
- **Las cosas que lleva cada uno entran, solo en cómo se muestran.** El pedido dice "quizás". Mostrar el nombre del grupo refleja que las cosas se llevan entre los dos sin cambiar los items ni la forma de asignarlos.
- **Los grupos se arman en cada juntada.** Los participantes son nombres sueltos por juntada, y la app no sabe que "Leo" es la misma persona en otra.
- **Los arma quien puede editar participantes**, porque cambian las cuentas de todos.
- **Al sacar a un integrante, sus items quedan sin asignar**, aunque se vieran como del grupo. Es lo que ya avisa la confirmación.
- **El último conector del nombre puede ser "y" o "e"** ("Ana e Inés"): las dos formas son válidas.

## Fuera de alcance

- Recordar parejas entre juntadas o armarlas al crear la juntada.
- Ponerle un nombre propio al grupo o editar sus integrantes sin deshacerlo.
- Asignar un item o cargar un gasto directamente a nombre del grupo.
- Agrupar en Transporte, que sigue siendo por persona.
- Repartos distintos (chicos que no pagan, porcentajes) y registro de devoluciones.
- Rechazar gastos a nombre de quien no es participante, y corregir los ya cargados. Es un error anterior a este caso; se corrige en un cambio aparte.
- Corregir los centavos que hoy quedan sin repartir por el redondeo.
