import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class ProseStrong extends Box {
  constructor(content) {
    super(content, 'strong')
    this.style({
      color: designTokens.color.text,
      fontWeight: '700',
    })
  }
}
