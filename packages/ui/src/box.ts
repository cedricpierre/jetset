import { type Content, Widget } from '@jetset/dom'

export class Box extends Widget<HTMLDivElement> {
  constructor(content: Content = []) {
    super(content, 'div')
  }
}
