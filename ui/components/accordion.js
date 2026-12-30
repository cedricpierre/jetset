import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Accordion extends Box {
  constructor(items = [], { multiple = true, label = 'Accordion' } = {}) {
    super(
      items.map(({ title, content, open = false }) =>
        new Box(
          [
            new Box(title, 'summary').class(ui.tw.accordion.trigger),
            new Box(content, 'div').class(ui.tw.accordion.content),
          ],
          'details',
        )
          .attr('open', open ? '' : null)
          .class(ui.tw.accordion.item)
          .on('toggle', (event) => {
            if (!multiple && event.currentTarget.open) {
              for (const sibling of event.currentTarget.parentElement.children) {
                if (sibling !== event.currentTarget) sibling.open = false
              }
            }
          }),
      ),
      'div',
    )
    this.attr('aria-label', label).attr('data-multiple', multiple ? 'true' : 'false')
    this.class(ui.tw.accordion.base)
  }
}
