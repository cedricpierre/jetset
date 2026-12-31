import { Widget } from '../../dom/src/index.js'

/** Base class for native form controls. */
export abstract class Field<E extends HTMLElement = HTMLElement> extends Widget<E> {}
