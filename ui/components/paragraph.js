import { Paragraph as NativeParagraph } from '../../dist/index.js'
import { ui } from './theme.js'

export class Paragraph extends NativeParagraph {
  constructor(content) {
    super(content)
    this.class(ui.tw.typography.p)
  }
}
