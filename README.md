# Sistema de Diseño Accesible Intensivo

Librería de componentes en React con documentación en Storybook. El diseño vive en [Figma](https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2), que es la fuente de verdad: tokens, componentes y propiedades se llaman igual en Figma y en el código.

Se publica en GitHub Packages como **`@cgm164/sistema-diseno`**.

## Usarla en otro proyecto

GitHub Packages pide un token para instalar, aunque el paquete sea visible.

1. Crea un token clásico en GitHub (Settings → Developer settings → Personal access tokens) con el permiso `read:packages`.
2. En la raíz del proyecto que la va a usar, crea un `.npmrc`:

   ```ini
   @cgm164:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
   ```

3. Exporta el token y instala (React 19 es dependencia par):

   ```bash
   export NODE_AUTH_TOKEN=<tu token>
   npm install @cgm164/sistema-diseno
   ```

4. Importa los estilos una vez, en la entrada de la app, y usa las componentes:

   ```tsx
   import '@cgm164/sistema-diseno/estilos.css';
   import { Casilla } from '@cgm164/sistema-diseno';

   <Casilla etiqueta="Es para regalo" />;
   ```

`estilos.css` lleva los tokens y los estilos de todas las componentes. Si solo quieres las variables CSS, importa `@cgm164/sistema-diseno/tokens.css`. La fuente Inter se instala como dependencia y la carga el propio paquete.

En el CI del proyecto que la usa, pasa el token como `NODE_AUTH_TOKEN` (en GitHub Actions basta `secrets.GITHUB_TOKEN` si el repo tiene acceso de lectura al paquete).

## Para agentes

El paquete lleva su documentación para los agentes de programación (Claude Code, Codex, Cursor…), generada de Storybook y Figma y con la misma versión que la librería:

- `node_modules/@cgm164/sistema-diseno/dist/docs/index.md`: índice con las reglas, las componentes, los fundamentos y los tokens. Una ficha en Markdown por componente.
- CLI:

  ```bash
  npx sistema-diseno agentes            # añade al AGENTS.md del proyecto un bloque que apunta a las docs (una vez; --claude crea también CLAUDE.md)
  npx sistema-diseno docs list          # índice
  npx sistema-diseno docs show Casilla  # ficha de una componente
  ```

El bloque de `AGENTS.md` no lleva número de versión: al actualizar la librería, el agente lee las docs nuevas sin volver a ejecutarlo.

## Desarrollar

Necesitas Node 20 o superior.

```bash
npm install
npm run storybook
```

Storybook se abre en http://localhost:6006.

| Script | Qué hace |
|---|---|
| `npm run storybook` | Arranca Storybook en local |
| `npm run build` | Genera la librería en `dist/` (JS, tipos y CSS) |
| `npm run build-storybook` | Genera la versión estática de Storybook |
| `npm run docs-agentes` | Regenera `dist/docs/` (docs para agentes) desde Storybook; va incluido en `build` |
| `npm run test:docs-agentes` | Comprueba la documentación para agentes (después de `build`) |
| `npm run tokens` | Regenera `src/tokens/tokens.css` desde `src/tokens/figma.json` |
| `npm run lint` | Revisa el código con oxlint |
| `npx changeset` | Añade una nota de cambio para la próxima versión |
| `npx vitest run --project storybook` | Ejecuta los tests de las historias |

## Publicar una versión

1. En tu PR, ejecuta `npx changeset`, elige patch, minor o major y describe el cambio. Se crea un archivo en `.changeset/`.
2. Al fusionar en `main`, el workflow **Publicar** abre o actualiza la PR **Versión nueva** con el número de versión y el `CHANGELOG.md`.
3. Al fusionar la PR **Versión nueva**, se publica en GitHub Packages y se crea el tag de la versión.

Para que el workflow pueda abrir esa PR, en GitHub activa Settings → Actions → General → «Allow GitHub Actions to create and approve pull requests».

## Sincronización diaria con Figma

Cada día a las 9:00, una tarea programada de Claude en el Mac de Carlos comprueba si Figma ha cambiado (variables, estilos de texto y propiedades de las componentes) y, si ha cambiado, sigue la skill [`/sincronizar-figma`](.claude/skills/sincronizar-figma/SKILL.md):

1. Lleva los cambios al código en una PR con la etiqueta `sincronizacion-figma`.
2. La revisa (revisión de código, contraste WCAG 2.2 AA, lint, build y pruebas de Storybook).
3. Si no rompe nada, la fusiona y fusiona la PR **Versión nueva**, que publica el paquete.

Lo que rompe algo (eliminaciones, renombrados, cambios de tipo), las componentes nuevas y cualquier contraste que empeore se quedan en una PR con la etiqueta `necesita-revision`. Las componentes nuevas abren además una issue con la etiqueta `componente-nueva`.

Para ver qué ha cambiado sin tocar nada: `node scripts/sincronizar-figma.mjs fundamentos|componentes <salida de Figma>` (ver la skill).

## Estructura

- `src/tokens/figma.json`: copia de las variables y estilos de texto de Figma.
- `src/tokens/tokens.css`: variables CSS generadas. No se edita a mano.
- `src/ui/figma-componentes.json`: foto de las componentes de Figma y sus propiedades, para detectar cambios.
- `scripts/sincronizar-figma.mjs` y `scripts/figma/`: lectura de Figma y comparación con el código.
- `src/docs/fundamentos/`: documentación de color, tipografía, espacio, forma, foco y accesibilidad.
- `src/ui/`: componentes de la librería. `src/ui/index.ts` decide qué se publica.
- `src/index.ts`: entrada del paquete publicado.
- `scripts/docs-agentes.mjs` y `scripts/docs-agentes/`: generador de la documentación para agentes (`dist/docs/`); `scripts/cli.mjs`, la CLI `sistema-diseno`.

## Reglas

Las reglas de trabajo están en [AGENTS.md](AGENTS.md). En resumen:

- Mismos nombres que en Figma.
- Solo tokens, nunca valores escritos a mano.
- Si el código y Figma no coinciden, se pregunta antes de cambiar nada.
