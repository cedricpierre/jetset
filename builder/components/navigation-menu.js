import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  constructor(items = []) {
    super(
      items.map((item) =>
        new Box(item.label, 'a').attr('href', item.href).style(ui.navigation.item),
      ),
      'nav',
    )
    this.attr('aria-label', 'Main navigation')
    this.style(ui.navigation.menu)
  }
}
