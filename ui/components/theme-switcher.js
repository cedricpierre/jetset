import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class ThemeSwitcher extends Box {
  #theme

  constructor(content, theme = 'dark') {
    super(content)
    this.#theme = reactive(theme)
    this.attr('data-theme', this.#theme)
    this.class(reactive(() => ui.tw.themeMode[this.#theme.value] ?? ui.tw.themeMode.dark))
  }
}
