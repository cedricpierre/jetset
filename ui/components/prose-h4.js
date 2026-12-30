import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH4 extends ProseElement {
  constructor(content) {
    super(content, 'h4', ui.tw.typography.h4)
  }
}
