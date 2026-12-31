import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content, theme = 'dark') {
    super(content)
    const resolved = recipeKey(theme, ui.tw.themeMode, 'dark')
    this.attr('data-theme', resolved)
    this.class(mapOption(resolved, (key) => ui.tw.themeMode[key]))
  }
}
