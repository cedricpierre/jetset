import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseHeading extends Box {
  constructor(content, level = 2) {
    super(content, `h${Math.min(6, Math.max(1, level))}`)
    this.class(ui.tw.typography[`h${Math.min(6, Math.max(1, level))}`])
  }
}
