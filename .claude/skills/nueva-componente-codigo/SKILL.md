---
name: nueva-componente-codigo
description: Receta para pasar a código una componente del sistema de diseño (Arte Norte) que ya existe en Figma. Crea la componente React accesible sobre React Aria, las historias de Storybook con pruebas de teclado y ARIA, y su ficha de documentación en MDX. Antes de escribir código investiga el patrón del ARIA Authoring Practices Guide (APG) del W3C y los criterios WCAG 2.2 AA que aplican. Úsala cuando pidan crear, implementar o pasar a código una componente, llevarla a Storybook o hacer su componente React a partir de Figma.
---

# Nueva componente en código

Es la hermana de `/nueva-componente-figma`: aquella crea la componente en Figma; esta la lleva a código.

Archivo de Figma: https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2 (fileKey `cG4LQeErHQzHR46VSAhTt2`). Es la fuente de verdad.

Cada componente en código tiene siempre lo mismo, en `src/ui/<NombreCodigo>/`:

1. `<NombreCodigo>.tsx`: la componente, construida sobre React Aria Components.
2. `<NombreCodigo>.css`: sus estilos, solo con tokens de rol.
3. `<NombreCodigo>.stories.tsx`: una historia por variante y estado, más las historias **Teclado** y **ARIA**.
4. `<NombreCodigo>.contrato.ts`: el contrato de accesibilidad como datos. Lo pinta la ficha y sirve de matriz de trazabilidad.
5. `<NombreCodigo>.mdx`: la ficha del componente en Storybook, con las mismas secciones que la ficha de Figma.
6. Una línea en `src/ui/index.ts` que la exporta.

Lee cada referencia en el paso que la cita:

- [references/preparacion.md](references/preparacion.md): lo que el proyecto necesita una sola vez (React Aria, TypeScript 6 para Storybook, axe que hace fallar los tests, carpeta `src/ui`).
- [references/accesibilidad.md](references/accesibilidad.md): cómo se investiga el patrón del APG y se escribe el **contrato de accesibilidad**. Incluye la tabla de componentes del sistema con su patrón.
- [references/componente.md](references/componente.md): estructura, nombres de props y estilos.
- [references/historias.md](references/historias.md): qué historias se escriben y cómo se prueban el teclado y el ARIA.
- [references/documentacion.md](references/documentacion.md): la ficha MDX sección a sección.

## Reglas de oro

- **La accesibilidad no es opcional.** No se escribe código hasta tener el contrato de accesibilidad (paso 3). No se cierra hasta que cada línea del contrato tenga una prueba que pasa o esté marcada para revisión manual. Una violación de axe es un fallo, no un aviso.
- **El comportamiento sale del APG; el cumplimiento, de WCAG 2.2 AA.** Lee siempre la página del patrón en https://www.w3.org/WAI/ARIA/apg/patterns/ en esta sesión. No la escribas de memoria.
- **Figma manda en el aspecto y en los nombres.** Mismos nombres de componente, propiedades y valores que en Figma (ver [componente.md](references/componente.md)). Solo tokens de rol; nunca la paleta ni valores en crudo.
- **Si Figma, el APG y React Aria no coinciden, para y pregunta.** Por ejemplo, si a la tarjeta de teclado de la ficha de Figma le falta una tecla que el APG exige. No decidas tú cuál tiene razón.
- **No toques otras componentes.** Si ves algo que no cuadra, avísalo al final.

## Receta

### 0. Preparación

- Invoca `/component-docs` y `/write-stories` antes de editar nada (lo pide AGENTS.md). Sigue la salida de `npx storybook skills write-stories`: si contradice la sintaxis de las historias de esta skill, manda la salida.
- Comprueba los requisitos de [preparacion.md](references/preparacion.md). Si falta alguno, aplícalo antes que la componente, en un paso aparte y avisando al usuario.
- Carga la skill de Figma `figma-use` (o el recurso `skill://figma/figma-use/SKILL.md`) y abre `create_session` con el fileKey. Reutiliza el `sessionId`.
- Comprueba que no existen ya `src/ui/<NombreCodigo>/` ni una exportación con ese nombre (usa `/component-docs`). Si existen, es un cambio, no una componente nueva: pregunta.

### 1. Lectura de Figma (solo lectura)

De la página `↳ Nombre`:

- **Maestro** (COMPONENT_SET en x=1760): propiedades y valores (`componentPropertyDefinitions`), `description` y capas internas. Usa `get_metadata` y `get_design_context` sobre el set, y `get_screenshot` de una variante de cada fila.
- **Ficha del componente** (frame en x=0): de la Cabecera, la frase de uso, el estado y la nota. De la Anatomía, las partes. De Uso, el Haz / No hagas. Y la tarjeta **Accesibilidad y código** entera: nombre accesible, teclas, estados ARIA, base de React Aria y nombre en código.
- **Tokens**: las variables enlazadas en el maestro. Todas deben existir en `src/tokens/tokens.css`. Si falta alguna, para: antes hay que actualizar los tokens (`npm run tokens`).
- **Valores sin token en Figma**: busca en el maestro medidas, opacidades o grosores que no estén enlazados a una variable (`boundVariables` vacío). Cada uno es una pregunta para el brief: propone crear la variable en Figma. Si el usuario acepta, sigue [preparacion.md → Un token nuevo](references/preparacion.md#6-un-token-nuevo).

Si la página `↳ Nombre` no existe, para y propón crearla antes con `/nueva-componente-figma`.

### 2. Elegir el patrón

Usa la tabla de [accesibilidad.md → Componentes del sistema](references/accesibilidad.md#componentes-del-sistema) para asignar a la componente uno o varios patrones del APG y su base de React Aria. Si la componente no está en la tabla, elige con [accesibilidad.md → Cómo elegir el patrón](references/accesibilidad.md#cómo-elegir-el-patrón). Si ningún patrón encaja, para y pregunta.

### 3. Investigación y contrato de accesibilidad (bloqueante)

Sigue [accesibilidad.md](references/accesibilidad.md):

1. Lee la página del patrón del APG y al menos uno de sus ejemplos, con sus tablas «Keyboard Support» y «Role, Property, State, and Tabindex Attributes». Si no tienes WebFetch, usa el agente `web-fetch`.
2. Lee la documentación de la base de React Aria (https://react-spectrum.adobe.com/react-aria/). Anota qué resuelve sola y qué te toca a ti: etiqueta, descripción, mensajes de error…
3. Escribe el **contrato de accesibilidad** con el formato fijo: nombre accesible, teclado, roles y atributos por estado, foco y criterios WCAG. Después lo guardarás en `<NombreCodigo>.contrato.ts`.
4. Compáralo con la tarjeta «Accesibilidad y código» de la ficha de Figma y anota cada diferencia.

### 4. Brief (una sola pregunta al usuario)

Antes de escribir código, propón esta tabla y confírmala en un único mensaje:

| Campo | Ejemplo (Casilla) |
|---|---|
| Nombre en Figma / en código | Casilla / Casilla |
| Patrón del APG | Checkbox (dos estados), con su enlace |
| Base de React Aria | Checkbox |
| Props (de Figma a código) | Etiqueta → `etiqueta`; Texto de error + Estado=Error → `error?: string`; Estado=Desactivada → `desactivada`; Marca → `isSelected` / `defaultSelected` / `isIndeterminate` (estado de uso) |
| Estados que no son props | Sobre y Foco (los da React Aria) |
| Contrato de accesibilidad | El contrato completo del paso 3 |
| Diferencias con la ficha de Figma | «La ficha no menciona aria-invalid» o «Ninguna» |
| Historias | SinMarcar, Marcada, Indeterminada, Foco, ErrorState (name «Error»), Desactivada, Teclado, ARIA |

Si hay diferencias con Figma, pregunta en el mismo brief cómo resolverlas. Después de la confirmación, trabaja sin interrumpir salvo bloqueo.

### 5. Componente

Sigue [componente.md](references/componente.md). Al terminar:

- `npx tsc -b` sin errores y `npm run lint` sin avisos nuevos.
- Busca valores en crudo en el CSS y el TSX (`#`, `rgb(`, `px`, `rem`, números sueltos en estilos): tiene que haber cero resultados.

### 6. Historias

Sigue [historias.md](references/historias.md): una historia por variante y estado, más **Teclado** (recorre cada fila del contrato de teclado) y **ARIA** (comprueba roles y atributos de cada estado).

### 7. Ficha en Storybook

Sigue [documentacion.md](references/documentacion.md). El MDX tiene las secciones Cabecera · Variantes · Anatomía · Uso · Accesibilidad · Código y se alimenta de las historias reales.

### 8. Verificación y cierre

1. Ejecuta `npx storybook tools test run src/ui/<NombreCodigo>`, que pasa las pruebas de interacción y axe. Todo debe quedar en verde. Si algo falla, arregla la componente, nunca la prueba ni la regla de axe.
2. **Auditoría independiente**: lanza el subagente `auditor-accesibilidad` (skill `/auditar-accesibilidad`) sobre la componente, sin tu razonamiento ni tus conclusiones. Arregla los hallazgos **bloqueantes** e **importantes** en la componente, las historias o el contrato, repite el punto 1 y vuelve a lanzarlo. Como mucho dos rondas: lo que quede va al resumen. Sus «Preguntas para Carlos» se las haces al usuario; no las decidas tú.
3. **Matriz de trazabilidad**: una fila por línea del contrato con la historia o prueba que la cubre y el resultado de la auditoría (Cumple, Falla o No verificable), o «Revisión manual» con el motivo. Siempre quedan en manual la prueba con lector de pantalla (VoiceOver y NVDA, con el guion que deja el auditor) y el modo de alto contraste. El zoom al 200 % (WCAG 1.4.4) y el reflujo a 320 px (WCAG 1.4.10) los mide el auditor.
4. Resumen al usuario: archivos creados, enlace a la página de Figma, la matriz, el veredicto de la auditoría con lo que se arregló y lo que queda, las diferencias con Figma y cómo se resolvieron, y lo pendiente. La ficha queda en **Borrador · 0.1** hasta que el usuario la apruebe después de la revisión manual.
5. Crea un changeset `minor` para la componente nueva (`.changeset/<nombre-codigo>.md`, con el texto «Componente <NombreCodigo>») y comprueba que `npm run build` pasa.
6. Recuérdale: «Usa la skill /ui-review para ver las componentes cambiadas en Storybook».
