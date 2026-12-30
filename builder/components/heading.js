import { Heading as NativeHeading } from '../../dist/index.js'
import { ui } from './theme.js'

export class Heading extends NativeHeading {
  constructor(content, level = 2) {
    super(content, level)
    this.style(level === 1 ? ui.typography.h1 : level === 2 ? ui.typography.h2 : ui.typography.h3)
  }
}
