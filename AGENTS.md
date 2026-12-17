# Instrucciones para agentes

## Fuente de verdad: Figma

El diseño vive en Figma y es la fuente de verdad del sistema:
https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2

- **Mismos nombres que en Figma.** Tokens, componentes y propiedades de los componentes se llaman en código igual que en Figma. No se traducen ni se renombran.
- **Solo tokens.** Ningún componente ni estilo usa valores en crudo: nada de colores (`#…`, `rgb()`), medidas (`px`, `rem`) ni tamaños de letra escritos a mano. Todo sale de una variable CSS de `src/tokens/tokens.css`.
- **Los componentes usan roles, nunca la paleta.** Se usa `var(--color-text-primary)`, no `var(--tinta-900)`.
- **Si el código y Figma no coinciden, pregunta antes de cambiar nada.** No decidas tú cuál de los dos tiene razón.

### Tokens

- `src/tokens/figma.json` es la copia de las variables y estilos de texto de Figma. `src/tokens/tokens.css` se genera a partir de ella con `npm run tokens`. No edites `tokens.css` a mano.
- Las variables CSS se llaman como indica el campo `codeSyntax.WEB` de cada variable de Figma: `color/background/page` → `--color-background-page`, `space/1` → `--space-1`.
- Los estilos de texto de Figma no tienen variables propias. Se convierten en `--texto-<estilo>-<propiedad>`, con el nombre del estilo en minúsculas y sin tildes. Por ejemplo, `--texto-titulo-1-peso`.
- Para actualizar los tokens, vuelve a leer las variables de Figma, actualiza `figma.json` y ejecuta `npm run tokens`.

### Componentes nuevos en Figma

- Para crear una componente nueva en Figma (maestro, página `↳` y ficha del componente), usa la skill `/nueva-componente-figma`.

### Sincronización diaria con Figma

- Cada día a las 9:00 una tarea programada en el Mac de Carlos sigue la skill `/sincronizar-figma`: lee Figma, lleva los cambios al código en una PR, la revisa, la fusiona y publica la versión.
- Es la única excepción a «si el código y Figma no coinciden, pregunta»: para cambios que no rompen nada (ni eliminaciones, ni renombrados, ni componentes nuevas, ni contraste que empeore), manda Figma. Lo demás queda en una PR con la etiqueta `necesita-revision`.
- `src/ui/figma-componentes.json` es la foto de las componentes de Figma y sus propiedades. La escribe `node scripts/sincronizar-figma.mjs componentes`; no la edites a mano salvo el campo `codigo`.

### Componentes nuevas en código

- Para pasar a código una componente que ya está en Figma (componente React, historias y ficha en Storybook), usa la skill `/nueva-componente-codigo`. Antes de escribir código investiga su patrón en el ARIA Authoring Practices Guide (APG) del W3C y los criterios WCAG 2.2 AA, y deja un contrato de accesibilidad con una prueba por cada línea.

### Auditoría de accesibilidad

- El subagente `auditor-accesibilidad` (`.claude/agents/auditor-accesibilidad.md`) revisa de forma independiente que el teclado, lo que recibe un lector de pantalla y los criterios básicos de WCAG 2.2 AA funcionan de verdad en el navegador. Sigue la skill `/auditar-accesibilidad`, que es donde están sus reglas.
- **Siempre como subagente, con contexto limpio y con el modelo Sonnet.** Nunca hagas la auditoría en el propio chat ni la lances como fork: lanza el subagente `auditor-accesibilidad` (o `/auditar-accesibilidad <componentes>`, que lo lanza por ti). Si no puedes lanzarlo, dilo y para.
- **Solo informa**: no edita ficheros. Devuelve un veredicto, los hallazgos con su evidencia, la matriz del contrato y el guion para la revisión manual con VoiceOver y NVDA.
- Lánzalo después de crear o cambiar una componente, sus estilos o los tokens de color, de foco o `target/*`, y dale la componente o el diff **sin tu razonamiento**. `/nueva-componente-codigo` y `/sincronizar-figma` ya lo hacen.
- Un hallazgo bloqueante o importante se arregla antes de cerrar. Lo que deja en «Preguntas para Carlos» no lo decidas tú.

## Documentación para agentes

- El paquete publica su documentación en Markdown para los agentes de quien lo instala: `dist/docs/` (índice, una ficha por componente, fundamentos, tokens y `componentes.json`) y la CLI `npx sistema-diseno` (`dist/cli.js`).
- Se genera en `npm run build` (`npm run docs-agentes`) a partir de las mismas fuentes que Storybook: el manifiesto de `storybook build`, las fichas MDX, los contratos de accesibilidad y `figma.json`. **No se escribe documentación aparte para agentes** ni se edita `dist/docs` a mano: si algo sale mal, se arregla la fuente o el generador (`scripts/docs-agentes/`).
- Cada pieza JSX de un MDX necesita su traductor en `scripts/docs-agentes/traductores.mjs`; si falta, el build falla.
- `npm run test:docs-agentes` comprueba que la salida está completa (después de `npm run build`).
- **Feedback de los consumidores.** El bloque que escribe `npx sistema-diseno agentes` pide al agente del consumidor que abra un issue con `npx sistema-diseno feedback` cuando encuentre un fallo, una necesidad, un hueco en la documentación o una barrera de accesibilidad. El issue lleva la marca `<!-- feedback-agente tipo=… -->`, y la Action `etiquetar-feedback.yml` le pone `feedback-agente` y la etiqueta del tipo. Esos issues son el roadmap que llega de los consumidores.

## Publicación

- La librería se publica en GitHub Packages como `@cgm164/sistema-diseno`. Lo que se publica es lo que exporta `src/index.ts` (a través de `src/ui/index.ts`), más `estilos.css` y `tokens.css`.
- Los imports de `src/index.ts` y `src/ui/index.ts` llevan la extensión (`./Casilla/Casilla.tsx`): los tipos publicados la necesitan.
- Todo cambio en componentes, estilos o tokens lleva un changeset (`npx changeset`): patch para arreglos, minor para algo nuevo, major si obliga a cambiar el código de quien la usa. No cambies la versión de `package.json` a mano.
- Antes de cerrar, `npm run build` tiene que pasar.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Navegador: solo agent-browser

En este repositorio **el único navegador que usan los agentes es [agent-browser](https://agent-browser.dev/)**, instalado como dependencia de desarrollo. Sirve para abrir Storybook, mirar una página, hacer capturas o probar algo a mano.

- **No uses ningún otro navegador**: ni el navegador integrado de la app de Claude (`mcp__Claude_Browser__*`, `preview_start`), ni Claude in Chrome (`mcp__claude-in-chrome__*`), ni el control del ordenador sobre un navegador, ni Playwright o Puppeteer escritos a mano. `.claude/settings.json` bloquea los dos primeros.
- **Usa siempre `npx agent-browser`**, no un `agent-browser` global: así se usa la versión fijada en `package.json`.
- Antes del primer comando, carga su guía: `npx agent-browser skills get core` (la skill `/agent-browser` del proyecto apunta ahí).
- **Flujo básico:**
  1. `npx agent-browser open <url>`: abre la página.
  2. `npx agent-browser snapshot -i`: lista los elementos interactivos con referencias (`@e1`, `@e2`…).
  3. `npx agent-browser click @e1` / `fill @e2 "texto"` / `press Tab`: interactúa con esas referencias.
  4. Vuelve a hacer `snapshot` después de cada cambio de la página. Las capturas, con `npx agent-browser screenshot <ruta>`.
- **Configuración:** `agent-browser.json` (solo se abren `localhost` y `127.0.0.1`, y el contenido de la página llega marcado como no fiable). `.claude/settings.json` la carga con `AGENT_BROWSER_CONFIG` y usa la sesión `sistema-diseno`. Si otro agente no lee ese fichero, exporta tú las dos variables: `AGENT_BROWSER_CONFIG=./agent-browser.json AGENT_BROWSER_SESSION=sistema-diseno`. Para abrir otro dominio, añádelo a `allowedDomains` y dilo en la PR.
- **Storybook:** arráncalo en segundo plano con `npm run storybook` y ábrelo con `npx agent-browser open http://localhost:6006`. Una historia sola: `http://localhost:6006/iframe.html?id=<historia>`.
- Las pruebas de las historias (`npx storybook tools test run`, `npx vitest`) siguen usando Playwright por debajo: eso no es un navegador del agente y no cambia.
- Si algo falla, `npx agent-browser doctor`. Al terminar, `npx agent-browser close`.

### Lector de pantalla virtual (plugin `lector`)

Para auditar la accesibilidad con agent-browser está el plugin [agent-browser-plugin-lector](https://github.com/cgm164/agent-browser-plugin-lector) (repositorio privado). Junta el lector virtual de Guidepup con el árbol de accesibilidad de Chrome. Cuando no coinciden, manda Chrome.

- **Instalación**, una vez por máquina: `npm install -g github:cgm164/agent-browser-plugin-lector`. Deja las órdenes `lector` y `agent-browser-plugin-lector`. No es una dependencia del proyecto porque el repositorio es privado y la CI no podría instalarlo.
- **Registro:** `agent-browser.json` declara el plugin `lector` (`npx agent-browser plugin list`).
- **Órdenes** sobre la pestaña abierta con agent-browser, con la zona como selector CSS (`#storybook-root` en una historia):
  - `lector leer <zona>`: la lectura en orden.
  - `lector tabular <zona>` y `--inverso`: las paradas de Tab y de Mayús + Tab.
  - `lector elemento <selector>`: nombre, rol, descripción y estados.
  - `lector rotor [encabezados|regiones|enlaces|campos|botones] <zona>`: las listas del rotor.
  - `lector anuncios iniciar|parar`: lo que dicen las regiones vivas durante una acción.

  `--json` da la salida completa. La orden sale con código 2 si hay errores.
- **Auditorías:** sigue la skill `/auditoria-lector`, que junta axe-core (`npx agent-browser a11y`), todas las órdenes de `lector` y un informe por criterio WCAG 2.2 AA. Para una componente, compara además la salida con su `<Nombre>.contrato.ts`: nombre accesible, teclado, atributos por estado y foco.
- El lector virtual **no sustituye** la prueba con VoiceOver y NVDA del apartado `manual` de cada contrato.

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
