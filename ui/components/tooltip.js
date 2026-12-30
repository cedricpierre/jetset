import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Tooltip extends Box {
  constructor(content, label) {
    super(content, 'span')
    this.attr('title', label)
    this.attr('aria-label', label)
    this.style({
      position: 'relative',
      display: 'inline-flex',
      cursor: 'help',
      textDecoration: 'underline dotted',
      textUnderlineOffset: '0.2em',
      textDecorationColor: designTokens.color.faint,
    })
  }
}
