import { Box, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({
    orientation = 'horizontal',
  }: { orientation?: Value<keyof typeof ui.tw.separator> } = {}) {
    super('', 'div')
    this.attr('role', 'separator')
    this.attr('aria-orientation', () =>
      toValue(orientation) === 'vertical' ? 'vertical' : 'horizontal',
    )
    this.class(() =>
      toValue(orientation) === 'vertical' ? ui.tw.separator.vertical : ui.tw.separator.horizontal,
    )
  }
}
