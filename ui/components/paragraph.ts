import { type Content, Paragraph as NativeParagraph } from '../../dist/index.js'
import { ui } from './theme.js'

export class Paragraph extends NativeParagraph {
  constructor(content: Content) {
    super(content)
    this.class(ui.tw.typography.p)
  }
}
