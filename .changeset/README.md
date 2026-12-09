# Changesets

Cada PR que cambia la librería publicada (componentes, estilos o tokens) añade aquí una nota de cambio:

```sh
npx changeset
```

Elige el tipo de versión:

- **patch**: arreglo que no cambia cómo se usa (un color de foco, un fallo de accesibilidad).
- **minor**: algo nuevo que no rompe nada (una componente nueva, una prop opcional nueva).
- **major**: un cambio que obliga a tocar el código de quien la usa (renombrar o quitar una prop).

Al fusionar en `main`, el workflow «Publicar» abre la PR «Versión nueva» con el número de versión y el CHANGELOG. Al fusionar esa PR, se publica en GitHub Packages.
