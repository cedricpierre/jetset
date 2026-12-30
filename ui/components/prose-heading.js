import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseHeading extends Box {
  constructor(content, level = 2) {
    super(content, `h${Math.min(6, Math.max(1, level))}`)
    this.style(level === 1 ? ui.typography.h1 : level === 2 ? ui.typography.h2 : ui.typography.h3)
  }
}
