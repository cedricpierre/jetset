import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseSmall extends ProseElement {
  constructor(content) {
    super(content, 'small', ui.tw.typography.small)
  }
}
