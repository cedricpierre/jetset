import { type Content, Widget } from '../../dom/src/index.js'

export class Label extends Widget<HTMLLabelElement> {
  constructor(content: Content = []) {
    super(content, 'label')
  }
}
