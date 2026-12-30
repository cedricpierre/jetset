import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Link extends Box {
  constructor(content, href, { external = false } = {}) {
    super(content, 'a')
    this.attr('href', href)
    if (external) this.attr('rel', 'noreferrer').attr('target', '_blank')
    this.style({
      color: designTokens.color.primaryHover,
      textUnderlineOffset: '0.2em',
      textDecorationColor: designTokens.color.primary,
    })
  }
}
