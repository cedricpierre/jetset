import { type Content, Widget } from '../../dom/src/index.js'

export class Box extends Widget<HTMLDivElement> {
  constructor(content: Content = []) {
    super(content, 'div')
  }
}
