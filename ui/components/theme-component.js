import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Theme extends Box {
  constructor(content, { mode = 'dark', primary = designTokens.color.primary } = {}) {
    super(content, 'div')
    this.attr('data-theme', mode)
    this.class(ui.tw.themeMode[mode] ?? ui.tw.themeMode.dark)
    this.style({
      '--ui-color-primary': primary,
    })
  }
}
