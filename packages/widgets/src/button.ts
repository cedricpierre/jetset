import { type Content, Widget } from '../../dom/src/index'

export class Button extends Widget<HTMLButtonElement> {
  constructor(content: Content = '') {
    super(content, 'button')
    this.attr('type', 'button')
  }
}
