import type { Contrato } from '../_ficha';

/** Contrato de accesibilidad de Casilla. Cada criterio dice qué historia lo prueba. */
export const contrato: Contrato = {
  patron: { nombre: 'Checkbox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
  ejemplos: [
    { nombre: 'casilla de dos estados', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox/' },
    { nombre: 'casilla mixta', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox-mixed/' },
  ],
  base: 'CheckboxField',
  nombreAccesible:
    'La etiqueta visible: «Es para regalo». Es un input nativo dentro de un label, así que pulsar la etiqueta también marca la casilla.',
  descripcion: 'En el estado Error, el texto de error es la descripción accesible (aria-describedby).',
  teclado: [
    { tecla: 'Tab', accion: 'Lleva el foco a la casilla. Si está desactivada, se la salta.', fuente: 'Ejemplo del APG · Figma' },
    { tecla: 'Espacio', accion: 'La marca o la desmarca. En una casilla madre, marca o desmarca todo el grupo.', fuente: 'APG · Figma' },
    { tecla: 'Mayús + Tab', accion: 'Saca el foco hacia atrás: no hay trampa de teclado.', fuente: 'WCAG 2.1.2' },
  ],
  atributos: [
    { estado: 'Todos', elemento: 'input', atributo: 'type', valor: 'checkbox' },
    { estado: 'Sin marcar', elemento: 'input', atributo: 'checked', valor: 'false' },
    { estado: 'Marcada', elemento: 'input', atributo: 'checked', valor: 'true' },
    { estado: 'Indeterminada', elemento: 'input', atributo: 'indeterminate (aria-checked)', valor: 'true (mixed)' },
    { estado: 'Indeterminada', elemento: 'input', atributo: 'aria-controls', valor: 'las casillas del grupo' },
    { estado: 'Error', elemento: 'input', atributo: 'aria-invalid', valor: 'true' },
    { estado: 'Error', elemento: 'input', atributo: 'aria-describedby', valor: 'el texto de error' },
    { estado: 'Desactivada', elemento: 'input', atributo: 'disabled', valor: 'true' },
  ],
  foco: [
    'El foco va al input; el anillo de foco (focus/width, focus/offset, color/focus) rodea la caja solo al llegar con el teclado.',
    'Un grupo de casillas lleva role="group" con nombre (aria-labelledby).',
  ],
  criterios: [
    { id: '1.3.1', nombre: 'Información y relaciones', como: 'Etiqueta asociada al input; grupo con nombre', prueba: 'ARIA · Casilla madre' },
    { id: '1.4.1', nombre: 'Uso del color', como: 'El error se explica con texto, no solo con el borde rojo', prueba: 'Error' },
    { id: '1.4.3', nombre: 'Contraste del texto', como: 'Etiqueta en color/text/primary y error en color/error sobre page', prueba: 'axe' },
    { id: '1.4.11', nombre: 'Contraste no textual', como: 'Borde de la caja en color/border; anillo de foco en color/focus', prueba: 'Revisión manual' },
    { id: '2.1.1', nombre: 'Teclado', como: 'Tab y Espacio', prueba: 'Teclado' },
    { id: '2.1.2', nombre: 'Sin trampas de teclado', como: 'Mayús + Tab saca el foco', prueba: 'Teclado' },
    { id: '2.4.7', nombre: 'Foco visible', como: 'data-focus-visible pinta el anillo', prueba: 'Foco · Teclado' },
    { id: '2.5.8', nombre: 'Tamaño del objetivo', como: 'Fila de al menos target/min (44 px)', prueba: 'ARIA' },
    { id: '3.3.1', nombre: 'Identificación de errores', como: 'Texto de error asociado con aria-describedby', prueba: 'ARIA' },
    { id: '4.1.2', nombre: 'Nombre, función, valor', como: 'Checkbox nativo con nombre, checked, mixed, invalid y disabled', prueba: 'ARIA · Indeterminada · Desactivada' },
  ],
  manual: [
    'Lector de pantalla: VoiceOver (macOS) y NVDA (Windows) anuncian nombre, estado, «mixto» y el error.',
    'Contraste no textual (1.4.11) del borde y del anillo de foco sobre page y card.',
    'Zoom al 200 % (1.4.4) y reflujo a 320 px (1.4.10) con etiquetas largas.',
    'Modo de alto contraste (forced-colors): la caja, la marca y el foco se siguen viendo.',
  ],
};
