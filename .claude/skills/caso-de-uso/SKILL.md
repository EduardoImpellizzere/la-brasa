---
name: caso-de-uso
description: Lleva un caso de uso, funcionalidad nueva o cambio de comportamiento de La Brasa por el equipo de sub-agentes PO, DEV y QA. Usar cuando se pide agregar o cambiar algo que hace la app. No hace falta para preguntas, textos o arreglos de una línea.
---

# Caso de uso: PO → DEV → QA

Vos orquestás: llamás a cada sub-agente, pasás el resultado al siguiente y sos
el único que habla con la persona. No escribas la especificación ni el código
por tu cuenta.

Los sub-agentes no ven esta conversación ni lo que hizo el anterior. Pasales
siempre las palabras exactas de la persona, las rutas y lo que ya se decidió.

## Pasos

1. **PO** (`po`): pasale el pedido textual. Devuelve la especificación en
   `docs/casos-de-uso/` y sus preguntas.
2. **Preguntas**: hacéselas a la persona todas juntas, con la opción
   recomendada. Con las respuestas, volvé a llamar al PO para que actualice la
   especificación. Si no hay preguntas, seguí sin esperar.
3. **DEV** (`dev`): pasale la ruta de la especificación. Si devuelve una duda de
   producto, resolvela con el PO o la persona antes de seguir.
4. **QA** (`qa`): pasale la ruta de la especificación y el resumen del DEV.
5. **Si QA rechaza**: pasale el informe completo al DEV y después volvé a
   llamar a QA. Si rechaza por tercera vez, pará y contale a la persona qué
   sigue fallando.
6. **Si QA aprueba**: hacé el commit en una rama, con la especificación
   incluida, y contale a la persona qué cambió, qué probó QA y qué no pudo
   probar. Si cambió `src/lib/schema.sql`, avisale que hay que correr
   `pnpm migrate` antes de publicar.

## Varios casos a la vez

Un solo PO los especifica todos, así detecta choques entre ellos. Después van de
a uno por DEV y QA: comparten archivos y el entorno de prueba. Un commit por
caso.
