import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageHeader extends Box {
  constructor(title: Content, description: Content = '', actions: readonly Content[] = []) {
    super(
      [
        new Box(title, 'h1').class([ui.tw.text.heading, 'text-4xl tracking-tight']),
        new Box(description, 'p').class([ui.tw.text.body, 'max-w-3xl']),
        ...actions,
      ],
      'header',
    )
    this.class(ui.tw.page.header)
  }
}
