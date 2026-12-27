import { Widget } from '../../dom/src/index.js'

export class DatalistOption extends Widget<HTMLOptionElement> {
  constructor(value: string) {
    super(value, 'option')
    this.attr('value', value)
  }
}
