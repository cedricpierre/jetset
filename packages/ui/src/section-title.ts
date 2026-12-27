import { type Content, Widget } from '../../dom/src/index.js'

export class SectionTitle extends Widget<HTMLHeadingElement> {
  constructor(content: Content = []) {
    super(content, 'h2')
  }
}
