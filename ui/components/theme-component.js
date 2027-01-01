import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Theme extends Box {
  constructor(content, { mode = 'dark', primary } = {}) {
    super(content, 'div')
    const resolved =
      isReactive(mode) || typeof mode === 'function'
        ? () => {
            const key = toValue(mode)
            return Object.hasOwn(ui.tw.themeMode, key) ? key : 'dark'
          }
        : Object.hasOwn(ui.tw.themeMode, mode)
          ? mode
          : 'dark'
    this.attr('data-theme', resolved)
    this.class(
      typeof resolved === 'function'
        ? () => ui.tw.themeMode[toValue(resolved)]
        : ui.tw.themeMode[resolved],
    )
    if (primary !== undefined) {
      this.style({
        '--ui-color-primary': primary,
      })
    }
  }
}
