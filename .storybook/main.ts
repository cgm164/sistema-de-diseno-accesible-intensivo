import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/Introduccion.mdx",
    "../src/docs/**/*.mdx",
    { "directory": "../src/ui", "titlePrefix": "Componentes", "files": "**/*.@(mdx|stories.tsx)" }
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite"
});