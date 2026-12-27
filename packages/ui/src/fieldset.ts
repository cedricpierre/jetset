import { type Content, Widget } from '../../dom/src/index.js'

export class Fieldset extends Widget<HTMLFieldSetElement> {
  constructor(content: Content = []) {
    super(content, 'fieldset')
  }
}
