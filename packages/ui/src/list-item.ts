import { type Content, Widget } from '../../dom/src/index.js'

export class ListItem extends Widget<HTMLLIElement> {
  constructor(content: Content = []) {
    super(content, 'li')
  }
}
