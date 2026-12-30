import { Box } from '../../dist/index.js'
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
              .attr('disabled', Boolean(item.disabled))
              .class([
                ui.tw.navigation.menuItem,
                item.disabled ? ui.tw.switch.disabled : '',
              ])
              .on('click', () => {
                if (item.disabled) return
                item.onSelect?.()
                onSelect?.(item)
              }),
          ),
          'div',
        )
          .attr('role', 'menu')
          .class([
            ui.tw.navigation.panel,
            placement.startsWith('top') ? 'bottom-[calc(100%+0.35rem)] top-auto' : '',
            placement.endsWith('end') ? 'left-auto right-0' : '',
          ]),
      ],
      'details',
    )
    this.attr('aria-label', label)
    this.class('relative w-fit')
  }
}
