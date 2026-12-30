import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH6 extends ProseElement {
  constructor(content) {
    super(content, 'h6', ui.tw.typography.h6)
  }
}
