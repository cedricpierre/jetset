import { type Content, Widget } from '../../dom/src/index.js'

export class Section extends Widget {
  constructor(content: Content = []) {
    super(content, 'section')
  }
}
