import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Kbd extends Box {
  constructor(key) {
    super(key, 'kbd')
    this.style({
      display: 'inline-block',
      padding: '0.2rem 0.4rem',
      border: `1px solid ${designTokens.color.line}`,
      borderRadius: designTokens.radius.small,
      backgroundColor: designTokens.color.raised,
      color: designTokens.color.muted,
      fontFamily: designTokens.font.mono,
      fontSize: '0.75rem',
    })
  }
}
