import { Box, type Content } from '../../dist/index.js'
import type { LinkItem } from './link.js'
import { ui } from './theme.js'

export class FooterColumns extends Box {
  constructor(columns: readonly { title: Content; links: readonly LinkItem[] }[]) {
    super(
      columns.map(({ title, links }) =>
        new Box(
          [
            new Box(title, 'strong').class(ui.tw.text.label),
            ...links.map((link) =>
              new Box(link.label, 'a').attr('href', link.href).class(ui.tw.text.body),
            ),
          ],
          'section',
        ).class(ui.tw.layout.stack),
      ),
      'footer',
    )
    this.class(ui.tw.layout.grid)
  }
}
