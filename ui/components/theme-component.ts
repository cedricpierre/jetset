import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export type ThemeMode = keyof typeof ui.tw.themeMode

export class Theme extends Box {
  constructor(
    content: Content,
    { mode = 'dark', primary }: { mode?: Value<ThemeMode>; primary?: Value<string> } = {},
  ) {
    super(content, 'div')
    const resolved = () => {
      const key = toValue(mode)
      return Object.hasOwn(ui.tw.themeMode, key) ? key : 'dark'
    }
    this.attr('data-theme', resolved)
    this.class(() => ui.tw.themeMode[resolved()])
    if (primary !== undefined) {
      this.style({
        '--ui-color-primary': primary,
      })
    }
  }
}
