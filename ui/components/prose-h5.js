import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH5 extends ProseElement {
  constructor(content) {
    super(content, 'h5', ui.tw.typography.h5)
  }
}
