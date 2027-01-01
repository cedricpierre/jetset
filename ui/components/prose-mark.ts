import type { Content } from '../../dist/index.js'
import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseMark extends ProseElement {
  constructor(content: Content) {
    super(content, 'mark', ui.tw.typography.mark)
  }
}
