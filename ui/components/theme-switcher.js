import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content, theme = 'dark') {
    super(content)
    const resolved =
      isReactive(theme) || typeof theme === 'function'
        ? () => {
            const key = toValue(theme)
            return Object.hasOwn(ui.tw.themeMode, key) ? key : 'dark'
          }
        : Object.hasOwn(ui.tw.themeMode, theme)
          ? theme
          : 'dark'
    this.attr('data-theme', resolved)
    this.class(
      typeof resolved === 'function'
        ? () => ui.tw.themeMode[toValue(resolved)]
        : ui.tw.themeMode[resolved],
    )
  }
}
