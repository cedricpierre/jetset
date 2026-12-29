import { type Value, Widget } from '../../dom/src/index.js'

export class Meter extends Widget<HTMLMeterElement> {
  constructor(value: Value<number>) {
    super([], 'meter')
    this.value(value)
  }

  value(value: Value<number>): this {
    return this.attr('value', value)
  }
  min(value: Value<number>): this {
    return this.attr('min', value)
  }
  max(value: Value<number>): this {
    return this.attr('max', value)
  }
  low(value: Value<number>): this {
    return this.attr('low', value)
  }
  high(value: Value<number>): this {
    return this.attr('high', value)
  }
  optimum(value: Value<number>): this {
    return this.attr('optimum', value)
  }
}
