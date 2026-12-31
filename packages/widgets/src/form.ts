import { type Content, Widget } from '../../dom/src/index.js'

export class Form extends Widget<HTMLFormElement> {
  constructor(content: Content = []) {
    super(content, 'form')
  }
}
