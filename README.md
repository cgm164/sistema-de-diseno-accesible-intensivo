# Sistema de Diseño Accesible Intensivo

Librería de componentes en React con documentación en Storybook. El diseño vive en [Figma](https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2), que es la fuente de verdad: tokens, componentes y propiedades se llaman igual en Figma y en el código.

## Empezar

Necesitas Node 20 o superior.

```bash
npm install
npm run storybook
```

Storybook se abre en http://localhost:6006.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run storybook` | Arranca Storybook en local |
| `npm run build-storybook` | Genera la versión estática de Storybook |
| `npm run tokens` | Regenera `src/tokens/tokens.css` desde `src/tokens/figma.json` |
| `npx vitest run --project storybook` | Ejecuta los tests de las historias |

## Estructura

- `src/tokens/figma.json`: copia de las variables y estilos de texto de Figma.
- `src/tokens/tokens.css`: variables CSS generadas. No se edita a mano.
- `src/docs/fundamentos/`: documentación de color, tipografía, espacio, forma, foco y accesibilidad.
- `src/components/`: componentes de la librería (próximamente).

## Reglas

Las reglas de trabajo están en [AGENTS.md](AGENTS.md). En resumen:

- Mismos nombres que en Figma.
- Solo tokens, nunca valores escritos a mano.
- Si el código y Figma no coinciden, se pregunta antes de cambiar nada.
