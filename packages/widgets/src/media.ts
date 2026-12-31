import { Widget } from '../../dom/src/index.js'

/** Base class for native media widgets, not a playback UI. */
export abstract class Media<E extends HTMLMediaElement> extends Widget<E> {}
