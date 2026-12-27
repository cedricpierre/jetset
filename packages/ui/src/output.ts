import { type Content, Widget } from '../../dom/src/index.js'

export class Output extends Widget<HTMLOutputElement> {
  constructor(content: Content = '') {
    super(content, 'output')
  }
}
