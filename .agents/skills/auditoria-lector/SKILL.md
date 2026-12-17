---
name: auditoria-lector
description: Auditoría de accesibilidad de una página o componente con agent-browser, axe-core y el lector de pantalla virtual (orden `lector`). Úsala cuando pidan auditar la accesibilidad, revisar cómo lo oye un lector de pantalla, comprobar el teclado o el foco, o preparar un informe WCAG 2.2 AA de una URL, una historia de Storybook o una zona de la página.
allowed-tools: Bash(agent-browser:*), Bash(npx agent-browser:*), Bash(lector:*), Bash(npx lector:*)
---

# Auditoría con lector de pantalla virtual

Combina tres fuentes y deja un informe por criterio WCAG 2.2 AA con pruebas:

- **axe-core** (`agent-browser a11y`): reglas automáticas (contraste, ARIA mal usado, etiquetas…).
- **Árbol de accesibilidad de Chrome**: lo que el navegador entrega de verdad a los lectores de pantalla. **Es la fuente de verdad.**
- **Lector virtual** (`lector`): simula la lectura en orden, el foco, el rotor y los anuncios. Cuando no coincide con Chrome, `lector` ya lo corrige y lo marca.

Un lector virtual **no sustituye** a VoiceOver, NVDA o JAWS ni a personas que los usan. Nunca declares que algo «cumple»: di qué se comprobó, qué falla y qué queda para revisión manual.

## Antes de empezar

1. Carga la guía de agent-browser una vez: `agent-browser skills get core`.
2. Abre la página: `agent-browser open <url>`. Para una historia de Storybook usa el lienzo suelto, `http://localhost:6006/iframe.html?id=<historia>&viewMode=story`, y la zona `#storybook-root`. `lector` no entra en iframes.
3. Comprueba que `lector` funciona: `lector --help`. Si no está, instala el plugin (ver el README).

## Pasos

Usa siempre la misma zona (selector CSS) en todas las órdenes. Sin zona se audita la página entera.

1. **Reglas automáticas**: `agent-browser a11y --tags wcag2a,wcag2aa,wcag21aa,wcag22aa --selector <zona> --json`. Cada violación es un error; los `incomplete` van a revisión manual.
2. **Estructura (rotor)**: `lector rotor <zona>`. Revisa encabezados (orden y saltos), regiones (una `main`, nombres distintos), enlaces (nombres que se entienden fuera de contexto) y campos (todos con nombre). Criterios 1.3.1, 2.4.1, 2.4.4, 2.4.6, 3.3.2, 4.1.2.
3. **Lectura en orden**: `lector leer <zona>`. ¿Se entiende el contenido oído de arriba abajo? ¿Hay texto que sobra o falta (iconos que se leen, imágenes sin texto alternativo)? Criterios 1.1.1, 1.3.1, 1.3.2. Anota cada corrección del lector virtual: suelen ser estados que solo están en propiedades del DOM (por ejemplo `indeterminate`).
4. **Teclado y foco**: `lector tabular <zona>` y `lector tabular <zona> --inverso`. Cada parada debe tener rol y nombre, el orden debe seguir el visual y no puede haber trampas. Criterios 2.1.1, 2.1.2, 2.4.3, 2.4.7, 4.1.2. El indicador de foco se detecta de forma aproximada: si sale «sin indicador», confírmalo con `agent-browser press Tab` y `agent-browser screenshot`.
5. **Elementos dudosos**: `lector elemento <selector>` para ver nombre, rol, descripción y estados según Chrome y según el lector virtual.
6. **Anuncios** de cada acción que deba avisar (guardar, error, resultados, carga): `lector anuncios iniciar`, haz la acción con agent-browser (`click`, `fill`, `press`), y `lector anuncios parar`. Criterio 4.1.3.
7. **Interacción con teclado** de cada patrón (APG): llega con Tab y usa `agent-browser press Space|Enter|ArrowDown|Escape`. Después de cada tecla, `lector elemento` sobre el elemento con foco para ver si el estado cambió.

Para leer la salida en otro programa usa `--json`. `lector` sale con código 2 si hay avisos de nivel error.

## Informe

Escríbelo en el idioma del usuario, con esta forma:

```
# Auditoría de accesibilidad: <página o componente>
Fecha · URL · zona · herramientas (agent-browser <versión>, axe-core, lector virtual)

## Resumen
<n> errores, <n> avisos, <n> puntos para revisión manual.

## Hallazgos por criterio
### <id> <nombre del criterio> — Falla | A revisar | Sin hallazgos
- Qué pasa, dónde (selector) y con qué orden se vio (pega la línea de la salida).
- Cómo arreglarlo, en una frase.

## Diferencias entre el lector virtual y Chrome
Tabla: elemento, lector virtual, Chrome. Explica que manda Chrome.

## Revisión manual pendiente
VoiceOver (macOS) y NVDA (Windows), zoom al 200 % (1.4.4), reflujo a 320 px (1.4.10), contraste no textual (1.4.11), alto contraste (forced-colors) y todo lo que salió como «incomplete» o «a revisar».
```

## Reglas

- Una violación de axe es un error, no un aviso.
- No inventes resultados: cada hallazgo lleva la línea de salida que lo prueba.
- Si `lector` y Chrome no coinciden, el hallazgo se basa en Chrome.
- Lo que no puedas comprobar con estas órdenes va a «Revisión manual», nunca a «Sin hallazgos».
