import { Box, toValue } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class DropdownMenu extends Box {
  constructor(label, items = [], { placement = 'bottom-start', onSelect } = {}) {
    super(
      [
        new Box(label, 'summary').attr('aria-haspopup', 'menu').class('list-none cursor-pointer'),
        new Box(
          items.map((item) =>
            new Box(item.label, 'button')
              .attr('type', 'button')
              .attr('role', 'menuitem')
              .attr('disabled', item.disabled ?? false)
              .class([
                ui.tw.navigation.menuItem,
                mapOption(item.disabled, (value) => (value ? ui.tw.switch.disabled : '')),
              ])
              .on('click', () => {
                if (toValue(item.disabled)) return
                item.onSelect?.()
                onSelect?.(item)
              }),
          ),
          'div',
        )
          .attr('role', 'menu')
          .class([
            ui.tw.navigation.panel,
            mapOption(placement, (value) =>
              value.startsWith('top') ? 'bottom-[calc(100%+0.35rem)] top-auto' : '',
            ),
            mapOption(placement, (value) => (value.endsWith('end') ? 'left-auto right-0' : '')),
          ]),
      ],
      'details',
    )
    this.attr('aria-label', label)
    this.class('relative w-fit')
  }
}
