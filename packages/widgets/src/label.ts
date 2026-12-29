import { type Content, type Value, Widget } from '../../dom/src/index.js'

export class Label extends Widget<HTMLLabelElement> {
  constructor(text: Content = '') {
    super(text, 'label')
  }

  for(id: Value<string>): this {
    return this.attr('for', id)
  }
}
