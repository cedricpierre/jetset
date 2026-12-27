import { type Content, Widget } from '../../dom/src/index.js'

export class PageTitle extends Widget<HTMLHeadingElement> {
  constructor(content: Content = []) {
    super(content, 'h1')
  }
}
