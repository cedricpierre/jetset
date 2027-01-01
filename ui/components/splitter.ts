import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(
    start: Content,
    end: Content,
    { orientation = 'horizontal' }: { orientation?: Value<keyof typeof ui.tw.splitter> } = {},
  ) {
    super([start, end])
    const resolved = () => {
      const key = toValue(orientation)
      return Object.hasOwn(ui.tw.splitter, key) ? key : 'horizontal'
    }
    this.attr('role', 'group').attr('aria-orientation', resolved)
    this.class(() => ui.tw.splitter[resolved()])
  }
}
