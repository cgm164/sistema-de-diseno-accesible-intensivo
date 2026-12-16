# @cgm164/sistema-diseno

## 0.3.0

### Minor Changes

- a4bd2cf: Canal de feedback para los agentes de quien usa el paquete: el bloque de `npx sistema-diseno agentes` incluye un apartado de feedback y hay un comando nuevo, `npx sistema-diseno feedback`, que abre un issue en el repositorio del sistema (fallo, necesidad, documentación o accesibilidad) con la versión instalada, busca duplicados y rechaza textos con datos del proyecto. Para recibir el bloque nuevo, vuelve a ejecutar `npx sistema-diseno agentes`.

## 0.2.0

### Minor Changes

- b1a4414: Documentación para agentes dentro del paquete: `dist/docs/` (índice, una ficha en Markdown por componente con props, ejemplos y contrato de accesibilidad, fundamentos, tokens y `componentes.json`) y la CLI `npx sistema-diseno` (`agentes`, `docs list`, `docs show`). Se genera de Storybook y Figma en cada versión.

## 0.1.1

### Patch Changes

- 01a9f92: Sincronización con Figma del 9 de diciembre de 2026:
  
  - `gris-600` pasa de `#2f2f2f` a `#595959` (lo usan `color/text/secondary` y `color/border`).

## 0.1.0

### Minor Changes

- Primera publicación en GitHub Packages: componente Casilla, tokens de Figma (`tokens.css`) y estilos de las componentes (`estilos.css`).
