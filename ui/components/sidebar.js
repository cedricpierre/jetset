import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Sidebar extends Box {
  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    this.style({
      width,
      flexShrink: '0',
      padding: '1rem',
      backgroundColor: designTokens.color.surface,
      borderRight: `1px solid ${designTokens.color.line}`,
    })
  }
}
