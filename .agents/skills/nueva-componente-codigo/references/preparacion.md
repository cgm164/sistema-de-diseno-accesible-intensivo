# Preparación del proyecto (una sola vez)

Compruébalo al empezar cada vez. Lo que ya esté hecho, sáltalo. Lo que falte, aplícalo en un paso propio, antes de la componente, y díselo al usuario en el resumen.

## 1. React Aria Components

Toda componente interactiva se construye sobre `react-aria-components`, que ya implementa el teclado, el foco y el ARIA de los patrones del APG.

- Comprueba: `react-aria-components` está en `dependencies` de `package.json`.
- Si falta: `npm install react-aria-components`.

## 2. TypeScript 6 para Storybook

Storybook lee los tipos de las componentes con la API del compilador de TypeScript. TypeScript 7 ya no la trae. Sin TypeScript 6, la tabla de props de la ficha sale incompleta.

- Comprueba: en `devDependencies`, `typescript` apunta a `npm:@typescript/typescript6@…` y existe `@typescript/native`.
- Si falta, sustituye la entrada `typescript` por estas dos, tal como indica Storybook (https://storybook.js.org/docs/configure/integration/typescript#typescript-7):

  ```json
  "@typescript/native": "npm:typescript@^7.0.2",
  "typescript": "npm:@typescript/typescript6@^6.0.2"
  ```

  Luego `npm install`, y comprueba que `npm run build` sigue pasando y que `npx storybook skills write-stories` ya no avisa de TypeScript 7.

## 3. axe hace fallar los tests

En `.storybook/preview.tsx`, dentro de `parameters`:

```ts
a11y: {
  // Una violación de accesibilidad hace fallar la prueba de la historia.
  test: 'error',
},
```

Ninguna historia puede bajarlo a `'todo'` ni a `'off'` ni desactivar reglas de axe. Si una regla parece un falso positivo, para y pregunta.

## 4. Carpeta `src/ui` y su sección en Storybook

- `src/ui/index.ts` existe y exporta cada componente (`export { Boton } from './Boton/Boton.tsx';`, con extensión: los tipos publicados la necesitan). La ficha de Figma dice `import { NombreCodigo } from './ui'`.
- `src/index.ts` también la reexporta: `export * from './ui/index.ts';`.
- En `.storybook/main.ts`, las componentes salen bajo «Componentes» y los MDX de `src/ui` no se cargan dos veces:

  ```ts
  "stories": [
    "../src/Introduccion.mdx",
    "../src/docs/**/*.mdx",
    { "directory": "../src/ui", "titlePrefix": "Componentes", "files": "**/*.@(mdx|stories.tsx)" }
  ],
  ```

## 5. Piezas compartidas de la ficha

`src/ui/_ficha/` contiene las piezas de documentación que usan todas las fichas MDX (ver [documentacion.md](documentacion.md#piezas-compartidas)). Si no existen, créalas la primera vez, con solo tokens, como `src/docs/fundamentos/componentes/`.

## 6. Un token nuevo

Cuando el maestro de Figma usa un valor sin variable y el usuario acepta crearla:

1. En Figma (con `figma-use` y `figma-generate-library`): crea la variable en la colección que toque (`Medidas` para medidas, grosores y opacidades), con descripción, `scopes` concretos y `codeSyntax.WEB` con `var(--…)`. Enlázala en las variantes de la componente. No toques otras componentes: dile al usuario cuáles tienen el mismo valor suelto.
2. Ojo con la opacidad: Figma la guarda **de 0 a 100**. Una variable de opacidad vale `40`, no `0.4`; `npm run tokens` la pasa a `0.4`.
3. Añade la variable a `src/tokens/figma.json` en una línea, con el mismo formato que las demás (no reformatees el archivo), y ejecuta `npm run tokens`.
4. Si el `ambito` es nuevo, añádelo al tipo `Ambito` y a `ambitos` de `src/docs/fundamentos/datos.ts`.

Tras aplicar cualquiera de estos pasos, ejecuta `npx storybook tools test run` para comprobar que las historias que ya existían siguen en verde.
