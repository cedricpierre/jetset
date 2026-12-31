import { Box } from '../../dist/index.js'
import { AccordionItem } from './accordion-item.js'
import { ui } from './theme.js'

export class Accordion extends Box {
  constructor(items = [], { multiple = true, label = 'Accordion' } = {}) {
    super(
      items.map(({ title, content, open = false }) =>
        new AccordionItem(title, content, {
          open,
        })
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
