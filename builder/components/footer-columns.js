import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class FooterColumns extends Box {
  constructor(columns) {
    super(
      columns.map(({ title, links }) =>
        new Box(
          [
            new Box(title, 'strong').style(ui.text.label),
            ...links.map((link) =>
              new Box(link.label, 'a').attr('href', link.href).style(ui.text.body),
            ),
          ],
          'section',
        ).style(ui.layout.stack),
      ),
      'footer',
    )
    this.style(ui.layout.grid)
  }
}
