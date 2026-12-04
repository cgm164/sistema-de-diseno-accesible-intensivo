---
name: nueva-componente-figma
description: Receta para crear una componente nueva en el Figma del sistema de diseño (Arte Norte), con su maestro, su página ↳ y su ficha del componente, igual que las que ya existen. Úsala cuando pidan crear, añadir o diseñar una componente nueva en Figma, hacer su ficha de componente o sumar un componente al sistema de diseño. Solo trabaja en Figma; el código React y las historias van aparte.
---

# Nueva componente en Figma

Archivo: https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2 (fileKey `cG4LQeErHQzHR46VSAhTt2`). Es la fuente de verdad del sistema.

Cada componente del sistema tiene siempre lo mismo:

1. Una página `↳ Nombre`, colocada tras la última página `↳` y antes de `Documentación`.
2. El **maestro** (COMPONENT_SET) en esa página, en x=1760, y=0.
3. La **Ficha del componente** en esa página, en x=0, y=0: Cabecera · Variantes · Anatomía · Uso · Accesibilidad y código.
4. Una fila en `Documentación` → «De Figma a código» → «Tabla de componentes».

Lee estas referencias antes de empezar:

- [references/ficha.md](references/ficha.md): la ficha sección a sección, con nombres de capa, tokens y estilos.
- [references/maestro.md](references/maestro.md): cómo se construye el maestro: propiedades, variantes, foco y descripción.
- [references/redaccion.md](references/redaccion.md): cómo se escriben los textos.
- [references/scripts.md](references/scripts.md): fragmentos de `use_figma` para cada paso.

## Reglas de oro

- **Mismos nombres que en Figma** y en español: componente, propiedades, valores y capas.
- **Solo tokens.** Todo color, espacio, radio y medida va enlazado a una variable de `Roles` o `Medidas`. Todo texto lleva un estilo de texto (`Título 1`, `Título 2`, `Cuerpo`, `Pequeño`, `Botón`, `Enlace`). Nunca la colección `Paleta` directamente.
- **Si falta un token, un estilo o un icono, para y pregunta.** No crees variables ni pongas valores sueltos.
- **No toques otras componentes.** Ni sus fichas ni sus maestros. Si ves algo que no cuadra, avísalo al final.
- **La ficha solo usa instancias del maestro nuevo** (y de los iconos de `Componentes`). Nada dibujado a mano que imite la componente.

## Receta

### 0. Preparación

- Carga las skills de Figma: `figma-use` y `figma-generate-library` (o sus recursos `skill://figma/figma-use/SKILL.md` y `skill://figma/figma-generate-library/SKILL.md`). Pasa sus nombres en `skillNames` de cada `use_figma`.
- `create_session` con el fileKey y una descripción de la componente. Reutiliza el `sessionId` en todas las llamadas.

### 1. Brief (una sola pregunta al usuario)

Antes de tocar Figma, propón y confirma en un único mensaje esta tabla. Rellena tú los valores que puedas deducir de componentes parecidas y marca los dudosos:

| Campo | Ejemplo (Campo de texto) |
|---|---|
| Nombre en Figma | Campo de texto |
| Nombre en código | CampoTexto |
| Base de React Aria | TextField |
| Para qué sirve (una frase) | Recoge un dato corto que quien compra escribe… |
| Propiedades de variante y valores | Estado: Normal, Sobre, Foco, Error, Desactivado |
| Otras propiedades (texto, booleano, cambio de instancia) | Etiqueta, Valor, Ayuda, Error (texto); Con ayuda (booleano) |
| Filas y columnas de la matriz | Filas: Estado · Columnas: Con ayuda sí / no |
| Partes de la anatomía | Etiqueta, Contenedor, Valor, Texto de ayuda, Mensaje de error |
| Haz / No hagas | Etiqueta visible / No usar el placeholder como etiqueta |
| Teclado | Tab, Mayús + Tab, Escribir |
| Estado de la ficha | Borrador · 0.1 (por defecto) |
| Nota de cabecera | Opcional |

Si una opción solo añade o quita partes (un segundo tirador, un icono), propónla como propiedad booleana: se ve como un interruptor en el panel (ver [maestro.md](references/maestro.md)).

Después de la confirmación, trabaja sin interrumpir salvo bloqueo.

### 2. Inspección (solo lectura)

Un `use_figma` de lectura que compruebe ([scripts.md → Inspección](references/scripts.md#inspección)):

- Que no existe ya una página `↳ Nombre` ni un componente con ese nombre.
- Que existe la página `Plantillas` con el frame «Plantilla de ficha». Si no existe, créala primero con [scripts.md → Crear la plantilla](references/scripts.md#crear-la-plantilla), avisando al usuario.
- Las variables, estilos de texto e iconos (`Icono/…`) que vas a necesitar. Si falta alguno, para y pregunta.

### 3. Página

Crea `↳ Nombre` y muévela detrás de la última página `↳`, antes de `Documentación`.

### 4. Maestro

Construye el COMPONENT_SET en x=1760 siguiendo [maestro.md](references/maestro.md). Al terminar:

- Pon la `description` con el formato fijo.
- Prueba cada propiedad booleana con una instancia temporal (y bórrala).
- Haz una captura del set y pasa la auditoría de valores en crudo ([scripts.md → Auditoría](references/scripts.md#auditoría)). Corrige antes de seguir.

### 5. Ficha

Duplica «Plantilla de ficha» en la página nueva, en x=0, y=0, y renómbrala «Ficha del componente». Rellénala en este orden, con `placeholder = true` en la sección mientras trabajas y `false` al acabarla:

1. Cabecera
2. Variantes (una matriz por maestro; si hay dos maestros, duplica la sección Variantes y titúlala con el nombre del segundo)
3. Anatomía
4. Uso
5. Accesibilidad y código

Todo lo que necesitas está en [ficha.md](references/ficha.md). Borra cualquier hueco `‹…›` que quede sin usar, incluida la Nota si no la hay.

### 6. Registro en Documentación

Añade la fila en «Tabla de componentes» clonando la última fila ([scripts.md → Fila en Documentación](references/scripts.md#fila-en-documentación)): Componente en Figma · Componente en código · Base de React Aria · `↳ Nombre`.

### 7. Verificación y cierre

- Auditoría de valores en crudo sobre toda la página `↳ Nombre`: cero resultados.
- Comprobación de estructura: las cinco secciones con sus nombres, ningún `‹` en ningún texto, el set con las propiedades del brief.
- Una captura de la ficha completa (`get_screenshot`) y compárala con la de `↳ Campo de texto` (frame `356:5`). Solo una captura más si corriges algo.
- Resumen al usuario: enlace a la página y al maestro (`?node-id=`), propiedades creadas, lo que quede pendiente y los desajustes que hayas visto en el archivo.
- Recuérdale que el código (componente React e historias) se hace aparte, siguiendo AGENTS.md.
