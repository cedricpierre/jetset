import { Heading as NativeHeading } from '../../dist/index.js'
import { ui } from './theme.js'

export class Heading extends NativeHeading {
  constructor(content, level = 2) {
    super(content, level)
    this.class(ui.tw.typography[`h${Math.min(6, Math.max(1, level))}`])
  }
}
