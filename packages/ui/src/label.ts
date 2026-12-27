import { type Value, Widget } from '../../dom/src/index.js'

export class Label extends Widget<HTMLLabelElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'label')
  }

  for(id: Value<string>): this {
    return this.attr('for', id)
  }
}
