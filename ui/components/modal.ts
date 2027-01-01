import { Box, type Content, Dialog, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface ModalOptions {
  label?: Value<string>
  title?: Content
  description?: Content
  closeLabel?: Value<string>
  onClose?: (event: MouseEvent) => void
}

export class Modal extends Dialog {
  constructor(
    content: Content,
    {
      label = 'Dialog',
      title,
      description,
      closeLabel = 'Close dialog',
      onClose,
    }: ModalOptions = {},
  ) {
    const body = [
      ...(title ? [new Box(title, 'h2').class([ui.tw.text.heading, 'text-xl'])] : []),
      ...(description ? [new Box(description, 'p').class(ui.tw.text.body)] : []),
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
    this.class([ui.tw.overlay.panel, ui.tw.overlay.dialog])
  }
}
