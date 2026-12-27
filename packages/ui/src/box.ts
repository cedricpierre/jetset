import { Widget, type Content } from '@jetset/dom'

export class Box extends Widget<HTMLDivElement> {
  constructor(content: Content = []) {
    super(content, 'div')
  }
}
