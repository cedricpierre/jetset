import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatAttachment extends Box {
  constructor(
    name: Value<string>,
    { type = 'file', onRemove }: { type?: Content; onRemove?: (event: MouseEvent) => void } = {},
  ) {
    super(
      [
        new Box(type, 'span').class(ui.tw.text.body),
        new Box(name, 'span').class(ui.tw.text.label),
        new Box('×', 'button')
          .attr('aria-label', () => `Remove ${toValue(name)}`)
          .on('click', (event) => onRemove?.(event)),
      ],
      'div',
    )
    this.class(ui.tw.chatAttachment)
  }
}
