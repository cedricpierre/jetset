import { type Content, Widget } from '../../dom/src/index.js'

export class Label extends Widget<HTMLLabelElement> {
  constructor(text: Content = '') {
    super(text, 'label')
  }
}
