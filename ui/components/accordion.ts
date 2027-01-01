import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { AccordionItem } from './accordion-item.js'
import { ui } from './theme.js'

export class Accordion extends Box {
  constructor(
    items: readonly { title: Content; content: Content; open?: Value<boolean> }[] = [],
    {
      multiple = true,
      label = 'Accordion',
    }: { multiple?: Value<boolean>; label?: Value<string> } = {},
  ) {
    super(
      items.map(({ title, content, open = false }) =>
        new AccordionItem(title, content, {
          open,
        }).on('toggle', (event) => {
          const item = event.currentTarget
          if (
            !toValue(multiple) &&
            item instanceof HTMLDetailsElement &&
            item.open &&
            item.parentElement
          ) {
            for (const sibling of item.parentElement.children) {
              if (sibling instanceof HTMLDetailsElement && sibling !== item) sibling.open = false
            }
          }
        }),
      ),
      'div',
    )
    this.attr('aria-label', label).attr('data-multiple', multiple)
    this.class(ui.tw.accordion.base)
  }
}
