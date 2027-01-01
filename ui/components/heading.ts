import { type Content, Heading as NativeHeading, type HeadingLevel } from '../../dist/index.js'
import { ui } from './theme.js'

export class Heading extends NativeHeading {
  constructor(content: Content, level: HeadingLevel = 2) {
    super(content, level)
    const tag = `h${Math.min(6, Math.max(1, level))}` as `h${HeadingLevel}`
    this.class(ui.tw.typography[tag])
  }
}
