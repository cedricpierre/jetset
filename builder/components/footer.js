import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Footer extends Box {
  constructor(content) {
    super(content, 'footer')
    this.style({
      width: 'min(100% - 2rem, 76rem)',
      margin: 'auto',
      padding: '1.5rem 0',
      borderTop: `1px solid ${designTokens.color.line}`,
      color: designTokens.color.muted,
    })
  }
}
