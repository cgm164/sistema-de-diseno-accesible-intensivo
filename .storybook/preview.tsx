import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';

import '../src/index';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    a11y: {
      // Una violación de accesibilidad hace fallar la prueba de la historia.
      test: 'error',
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
