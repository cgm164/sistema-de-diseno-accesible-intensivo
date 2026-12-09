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
| `npm run tokens` | Regenera `src/tokens/tokens.css` desde `src/tokens/figma.json` |
| `npm run lint` | Revisa el código con oxlint |
| `npx changeset` | Añade una nota de cambio para la próxima versión |
| `npx vitest run --project storybook` | Ejecuta los tests de las historias |

## Publicar una versión

1. En tu PR, ejecuta `npx changeset`, elige patch, minor o major y describe el cambio. Se crea un archivo en `.changeset/`.
2. Al fusionar en `main`, el workflow **Publicar** abre o actualiza la PR **Versión nueva** con el número de versión y el `CHANGELOG.md`.
3. Al fusionar la PR **Versión nueva**, se publica en GitHub Packages y se crea el tag de la versión.

Para que el workflow pueda abrir esa PR, en GitHub activa Settings → Actions → General → «Allow GitHub Actions to create and approve pull requests».

## Estructura

- `src/tokens/figma.json`: copia de las variables y estilos de texto de Figma.
- `src/tokens/tokens.css`: variables CSS generadas. No se edita a mano.
- `src/docs/fundamentos/`: documentación de color, tipografía, espacio, forma, foco y accesibilidad.
- `src/ui/`: componentes de la librería. `src/ui/index.ts` decide qué se publica.
- `src/index.ts`: entrada del paquete publicado.

## Reglas

Las reglas de trabajo están en [AGENTS.md](AGENTS.md). En resumen:

- Mismos nombres que en Figma.
- Solo tokens, nunca valores escritos a mano.
- Si el código y Figma no coinciden, se pregunta antes de cambiar nada.
