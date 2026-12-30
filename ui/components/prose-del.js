import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseDel extends ProseElement {
  constructor(content) {
    super(content, 'del', ui.tw.typography.del)
  }
}
