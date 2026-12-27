import { type Content, Widget } from '../../dom/src/index.js'

export class Navigation extends Widget {
  constructor(content: Content = []) {
    super(content, 'nav')
  }
}
