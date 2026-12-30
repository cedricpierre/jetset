import { Box, Dialog } from '../../dist/index.js'
import { ui } from './theme.js'

export class Modal extends Dialog {
  constructor(
    content,
    { label = 'Dialog', title, description, closeLabel = 'Close dialog', onClose } = {},
  ) {
    const body = [
      ...(title
        ? [
            new Box(title, 'h2').class([
              ui.tw.text.heading,
              'text-xl',
            ]),
          ]
        : []),
      ...(description
        ? [
            new Box(description, 'p').class(ui.tw.text.body),
          ]
        : []),
      content,
      ...(onClose
        ? [
            new Box('×', 'button')
              .attr('type', 'button')
              .attr('aria-label', closeLabel)
              .class(ui.tw.navigation.item)
              .on('click', onClose),
          ]
        : []),
    ]
    super(body)
    this.attr('aria-label', label)
    this.attr('aria-modal', 'true')
    this.class([
      ui.tw.overlay.panel,
      ui.tw.overlay.dialog,
    ])
  }
}
