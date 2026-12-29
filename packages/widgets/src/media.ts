import { type Value, Widget } from '../../dom/src/index.js'

/** Common native audio/video attributes, not a playback UI. */
export abstract class Media<E extends HTMLMediaElement> extends Widget<E> {
  src(value: Value<string>): this {
    return this.attr('src', value)
  }
  controls(value: Value<boolean> = true): this {
    return this.attr('controls', value)
  }
  preload(value: Value<'none' | 'metadata' | 'auto'>): this {
    return this.attr('preload', value)
  }
  loop(value: Value<boolean> = true): this {
    return this.attr('loop', value)
  }
}
