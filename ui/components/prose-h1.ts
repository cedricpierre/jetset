import type { Content } from '../../dist/index.js'
import { ProseElement } from './prose-element.js'
import { ui } from './theme.js'

export class ProseH1 extends ProseElement {
  constructor(content: Content) {
    super(content, 'h1', ui.tw.typography.h1)
  }
}
