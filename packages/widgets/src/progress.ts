import { type Value, Widget } from '../../dom/src/index.js'

export class Progress extends Widget<HTMLProgressElement> {
  constructor(value?: Value<number | undefined>) {
    super([], 'progress')
    if (value !== undefined) this.attr('value', value)
  }
}
