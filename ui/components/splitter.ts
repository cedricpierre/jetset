import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(
    start: Content,
    end: Content,
    { orientation = 'horizontal' }: { orientation?: Value<keyof typeof ui.tw.splitter> } = {},
  ) {
    super([start, end])
    this.attr('role', 'group').attr('aria-orientation', () =>
      toValue(orientation) === 'vertical' ? 'vertical' : 'horizontal',
    )
    this.class(() =>
      toValue(orientation) === 'vertical' ? ui.tw.splitter.vertical : ui.tw.splitter.horizontal,
    )
  }
}
