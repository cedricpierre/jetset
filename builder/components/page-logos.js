import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class PageLogos extends Box {
  constructor(names) {
    super(names.map((name) => new Box(name, 'span')))
    this.attr('aria-label', 'Partners')
    this.style({
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem',
      color: designTokens.color.muted,
    })
  }
}
