import { type Value, Widget } from '../../dom/src/index.js'

/** Attributes shared by native form controls. */
export abstract class Field<E extends HTMLElement = HTMLElement> extends Widget<E> {
  name(value: Value<string>): this {
    return this.attr('name', value)
  }
  required(value: Value<boolean> = true): this {
    return this.attr('required', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
}
