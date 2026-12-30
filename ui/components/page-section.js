import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageSection extends Box {
  constructor(title, content, description = '') {
    super(
      [
        new Box(title, 'h2').class([
          ui.tw.text.heading,
          'text-2xl',
        ]),
        ...(description
          ? [
              new Box(description, 'p').class(ui.tw.text.body),
            ]
          : []),
        content,
      ],
      'section',
    )
    this.class(ui.tw.page.section)
  }
}
