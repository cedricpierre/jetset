import { Widget, type Content } from '@jetset/dom'

export class Text extends Widget<HTMLSpanElement> {
  constructor(content: Content = '') {
    super(content, 'span')
  }
}
