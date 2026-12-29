import { type Content, Widget } from '../../dom/src/index.js'
import type { NativeContent } from './native-content.js'

export class ListItem extends Widget<HTMLLIElement> {
  constructor(content: Content = []) {
    super(content, 'li')
  }
}

export class List extends Widget<HTMLUListElement | HTMLOListElement> {
  constructor(
    content: NativeContent<ListItem> = [],
    options: {
      ordered?: boolean
    } = {},
  ) {
    super(content, options.ordered ? 'ol' : 'ul')
  }
}
