import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export type ThemeMode = keyof typeof ui.tw.themeMode

export class Theme extends Box {
  constructor(
    content: Content,
    { mode = 'dark', primary }: { mode?: Value<ThemeMode>; primary?: Value<string> } = {},
  ) {
    super(content, 'div')
    this.attr('data-theme', () => (toValue(mode) === 'light' ? 'light' : 'dark'))
    this.class(() => (toValue(mode) === 'light' ? ui.tw.themeMode.light : ui.tw.themeMode.dark))
    if (primary !== undefined) {
      this.style({
        '--ui-color-primary': primary,
      })
    }
  }
}
