import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  constructor(content, theme = 'dark') {
    super(content)
    this.attr('data-theme', theme)
    this.class(ui.tw.themeMode[theme] ?? ui.tw.themeMode.dark)
  }
}
