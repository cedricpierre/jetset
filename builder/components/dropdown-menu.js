import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class DropdownMenu extends Box {
  constructor(label, items = []) {
    super(
      [
        new Box(label, 'summary').style(ui.button.base),
        new Box(
          items.map((item) =>
            new Box(item.label, 'button').style(ui.navigation.item).on('click', item.onSelect),
          ),
          'div',
        ).style(ui.overlay.popover),
      ],
      'details',
    )
    this.style(ui.popover.base)
  }
}
