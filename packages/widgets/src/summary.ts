import { type Content, Widget } from '../../dom/src/index.js'

export class Summary extends Widget<HTMLElementTagNameMap['summary']> {
  constructor(content: Content = []) {
    super(content, 'summary')
  }
}
