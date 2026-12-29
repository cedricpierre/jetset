import { type Value, Widget } from '../../dom/src/index.js'

export class Progress extends Widget<HTMLProgressElement> {
  constructor(value?: Value<number | undefined>) {
    super([], 'progress')
    if (value !== undefined) this.value(value)
  }

  value(value: Value<number | undefined>): this {
    return this.attr('value', value)
  }

  max(value: Value<number>): this {
    return this.attr('max', value)
  }
}
