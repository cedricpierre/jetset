import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Theme extends Box {
  constructor(content, { mode = 'dark', primary = designTokens.color.primary } = {}) {
    super(content, 'div')
    this.attr('data-theme', mode)
    this.style({
      colorScheme: mode,
      '--ui-color-primary': primary,
    })
  }
}
