import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class ProseLink extends Box {
  constructor(content, href) {
    super(content, 'a')
    this.attr('href', href)
    this.style({
      color: designTokens.color.primaryHover,
      textDecorationColor: designTokens.color.primary,
      textUnderlineOffset: '0.2em',
    })
  }
}
