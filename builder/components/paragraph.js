import { Paragraph as NativeParagraph } from '../../dist/index.js'
import { ui } from './theme.js'

export class Paragraph extends NativeParagraph {
  constructor(content) {
    super(content)
    this.style(ui.typography.p)
  }
}
