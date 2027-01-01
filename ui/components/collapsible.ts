import { Box, type Content, Details, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Collapsible extends Details {
  constructor(label: Content, content: Content, { open = false }: { open?: Value<boolean> } = {}) {
    super([new Box(label, 'summary').class(ui.tw.text.label), content], open)
    this.class(ui.tw.collapsible)
  }
}
