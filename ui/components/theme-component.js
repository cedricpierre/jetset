import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { designTokens, ui } from './theme.js'

export class Theme extends Box {
  constructor(content, { mode = 'dark', primary = designTokens.color.primary } = {}) {
    super(content, 'div')
    const resolved = recipeKey(mode, ui.tw.themeMode, 'dark')
    this.attr('data-theme', resolved)
    this.class(mapOption(resolved, (key) => ui.tw.themeMode[key]))
    this.style({
      '--ui-color-primary': primary,
    })
  }
}
