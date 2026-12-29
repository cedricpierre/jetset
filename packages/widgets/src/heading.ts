import { type Content, Widget } from '../../dom/src/index.js'

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export class Heading extends Widget<HTMLHeadingElement> {
  constructor(content: Content = '', level: HeadingLevel = 1) {
    super(content, `h${level}`)
  }
}
