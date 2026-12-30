import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH3 extends ProseElement {
  constructor(content) {
    super(content, 'h3', ui.tw.typography.h3)
  }
}
