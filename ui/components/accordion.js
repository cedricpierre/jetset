import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Accordion extends Box {
  constructor(items = []) {
    super(
      items.map(({ title, content, open = false }) =>
        new Box(
          [
            new Box(title, 'summary').style(ui.text.label),
            new Box(content, 'div').style({
              ...ui.text.body,
              paddingTop: designTokens.space.small,
            }),
          ],
          'details',
        )
          .attr('open', open ? '' : null)
          .style({
            padding: designTokens.space.medium,
            borderBottom: `1px solid ${designTokens.color.line}`,
          }),
      ),
      'div',
    )
    this.style(ui.surface.base)
  }
}
