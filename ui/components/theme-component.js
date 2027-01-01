import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Theme extends Box {
  constructor(content, { mode = 'dark', primary } = {}) {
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
