import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH2 extends ProseElement {
  constructor(content) {
    super(content, 'h2', ui.tw.typography.h2)
  }
}
