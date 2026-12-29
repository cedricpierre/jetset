import { type Content, Widget } from '../../dom/src/index.js'

export class Main extends Widget<HTMLElementTagNameMap['main']> {
  constructor(content: Content = []) {
    super(content, 'main')
  }
}
