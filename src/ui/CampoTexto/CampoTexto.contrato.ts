import type { Contrato } from '../_ficha';

/** Contrato de accesibilidad de CampoTexto. Cada criterio dice qué historia lo prueba. */
export const contrato: Contrato = {
  patron: { nombre: 'Ninguno: control nativo (input de texto)', url: 'https://www.w3.org/WAI/tutorials/forms/' },
  ejemplos: [
    { nombre: 'etiquetas de formulario', url: 'https://www.w3.org/WAI/tutorials/forms/labels/' },
    { nombre: 'notificaciones de error', url: 'https://www.w3.org/WAI/tutorials/forms/notifications/' },
  ],
  base: 'TextField (Label, Input, Text slot="description", FieldError)',
  nombreAccesible:
    'La etiqueta visible: «Correo electrónico». Es un label asociado al input, así que pulsarla también lleva el foco al campo.',
  descripcion:
    'La ayuda («Te enviamos aquí el recibo») es la descripción accesible (aria-describedby). En el estado Error se suma el texto de error.',
  teclado: [
    { tecla: 'Tab', accion: 'Lleva el foco al campo. Si está desactivado, se lo salta.', fuente: 'HTML nativo · Figma' },
    { tecla: 'Escribir', accion: 'Cambia el valor del campo.', fuente: 'HTML nativo' },
    { tecla: 'Mayús + Tab', accion: 'Saca el foco hacia atrás: no hay trampa de teclado.', fuente: 'WCAG 2.1.2' },
  ],
  atributos: [
    { estado: 'Todos', elemento: 'input', atributo: 'type', valor: 'text (o el de la prop type)' },
    { estado: 'Todos', elemento: 'input', atributo: 'aria-labelledby / label for', valor: 'la etiqueta' },
    { estado: 'Con ayuda', elemento: 'input', atributo: 'aria-describedby', valor: 'el texto de ayuda' },
    { estado: 'Error', elemento: 'input', atributo: 'aria-invalid', valor: 'true' },
    { estado: 'Error', elemento: 'input', atributo: 'aria-describedby', valor: 'la ayuda y el texto de error' },
    { estado: 'Obligatorio', elemento: 'input', atributo: 'aria-required', valor: 'true' },
    { estado: 'Desactivado', elemento: 'input', atributo: 'disabled', valor: 'true' },
  ],
  foco: [
    'El foco va al input; el anillo de foco (focus/width, focus/offset, color/focus) lo rodea al llegar con el teclado.',
    'El error no mueve el foco: se anuncia al volver al campo, como su descripción.',
  ],
  criterios: [
    { id: '1.3.1', nombre: 'Información y relaciones', como: 'Label asociado al input; ayuda y error con aria-describedby', prueba: 'ARIA' },
    { id: '1.3.5', nombre: 'Identificar el propósito de la entrada', como: 'Se pasa autoComplete (por ejemplo, email) a la base', prueba: 'ARIA' },
    { id: '1.4.1', nombre: 'Uso del color', como: 'El error se dice con texto e icono, no solo con el borde rojo', prueba: 'Error' },
    { id: '1.4.3', nombre: 'Contraste del texto', como: 'Etiqueta y valor en color/text/primary, ayuda en color/text/secondary, error en color/error', prueba: 'axe' },
    { id: '1.4.11', nombre: 'Contraste no textual', como: 'Borde del campo en color/border; anillo de foco en color/focus', prueba: 'Revisión manual' },
    { id: '2.1.1', nombre: 'Teclado', como: 'Tab y escribir', prueba: 'Teclado' },
    { id: '2.1.2', nombre: 'Sin trampas de teclado', como: 'Mayús + Tab saca el foco', prueba: 'Teclado' },
    { id: '2.4.7', nombre: 'Foco visible', como: 'data-focus-visible pinta el anillo', prueba: 'Foco · Teclado' },
    { id: '2.5.8', nombre: 'Tamaño del objetivo', como: 'Campo de al menos target/min (44 px) de alto', prueba: 'ARIA' },
    { id: '3.3.1', nombre: 'Identificación de errores', como: 'aria-invalid y texto de error asociado', prueba: 'Error · ARIA' },
    { id: '3.3.2', nombre: 'Etiquetas o instrucciones', como: 'Etiqueta visible siempre; ayuda como descripción; obligatorio con aria-required', prueba: 'ARIA · Obligatorio' },
    { id: '4.1.2', nombre: 'Nombre, función, valor', como: 'textbox nativo con nombre, valor, invalid, required y disabled', prueba: 'ARIA · Desactivado' },
  ],
  manual: [
    'Lector de pantalla: VoiceOver (macOS) y NVDA (Windows) anuncian nombre, «obligatorio», «no válido», la ayuda y el error.',
    'Contraste no textual (1.4.11) del borde y del anillo de foco sobre page y card.',
    'Zoom al 200 % (1.4.4) y reflujo a 320 px (1.4.10) con ayudas y errores largos.',
    'Modo de alto contraste (forced-colors): el borde, el foco y el icono de error se siguen viendo.',
  ],
};
