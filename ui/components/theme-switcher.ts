import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import type { ThemeMode } from './theme-component.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content: Content, theme: Value<ThemeMode> = 'dark') {
    super(content)
    this.attr('data-theme', () => (toValue(theme) === 'light' ? 'light' : 'dark'))
    this.class(() => (toValue(theme) === 'light' ? ui.tw.themeMode.light : ui.tw.themeMode.dark))
  }
}
