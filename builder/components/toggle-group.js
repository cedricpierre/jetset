import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ToggleGroup extends Box {
  constructor(toggles, { label = 'Options' } = {}) {
    super(toggles)
    this.attr('role', 'group').attr('aria-label', label)
    this.style(ui.navigation.menu)
  }
}
