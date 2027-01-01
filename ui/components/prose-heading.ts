import { Box, type Content, type HeadingLevel } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseHeading extends Box {
  constructor(content: Content, level: HeadingLevel = 2) {
    const tag = `h${Math.min(6, Math.max(1, level))}` as `h${HeadingLevel}`
    super(content, tag)
    this.class(ui.tw.typography[tag])
  }
}
