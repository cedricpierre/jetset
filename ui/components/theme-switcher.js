import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content, theme = 'dark') {
    super(content)
    this.attr('data-theme', theme)
    this.style({
      colorScheme: theme,
      backgroundColor: designTokens.color.canvas,
      color: designTokens.color.text,
    })
  }
}
