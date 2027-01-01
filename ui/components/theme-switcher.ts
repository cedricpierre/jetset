import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import type { ThemeMode } from './theme-component.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content: Content, theme: Value<ThemeMode> = 'dark') {
    super(content)
    const resolved = () => {
      const key = toValue(theme)
      return Object.hasOwn(ui.tw.themeMode, key) ? key : 'dark'
    }
    this.attr('data-theme', resolved)
    this.class(() => ui.tw.themeMode[resolved()])
  }
}
