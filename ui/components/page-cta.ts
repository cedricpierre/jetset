import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageCTA extends Box {
  constructor(title: Content, description: Content, action?: Content) {
    super(
      [
        new Box(title, 'h2').class([ui.tw.text.heading, 'text-2xl']),
        new Box(description, 'p').class(ui.tw.text.body),
        action,
      ],
      'section',
    )
    this.class(ui.tw.page.cta)
  }
}
