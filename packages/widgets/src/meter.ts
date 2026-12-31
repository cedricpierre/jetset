import { type Value, Widget } from '../../dom/src/index.js'

export class Meter extends Widget<HTMLMeterElement> {
  constructor(value: Value<number>) {
    super([], 'meter')
    this.attr('value', value)
  }
}
