import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageFeature extends Box {
  constructor(title, description, icon) {
    super(
      [
        new Box(icon ?? '✦', 'span').class(ui.tw.badge.base),
        new Box(title, 'h3').class([
          ui.tw.text.heading,
          'text-lg',
        ]),
        new Box(description, 'p').class(ui.tw.text.body),
      ],
      'article',
    )
    this.class(ui.tw.page.feature)
  }
}
