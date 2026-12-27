import { type Content, Widget } from '../../dom/src/index'

export class Box extends Widget<HTMLDivElement> {
  constructor(content: Content = []) {
    super(content, 'div')
  }
}
