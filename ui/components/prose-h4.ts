import type { Content } from '../../dist/index.js'
import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH4 extends ProseElement {
  constructor(content: Content) {
    super(content, 'h4', ui.tw.typography.h4)
  }
}
