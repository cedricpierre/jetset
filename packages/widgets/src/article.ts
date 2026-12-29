import { type Content, Widget } from '../../dom/src/index.js'

export class Article extends Widget<HTMLElementTagNameMap['article']> {
  constructor(content: Content = []) {
    super(content, 'article')
  }
}
