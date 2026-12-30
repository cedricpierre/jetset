import { DropdownMenu } from './dropdown-menu.js'

export class ContextMenu extends DropdownMenu {
  constructor(items) {
    super('More actions', items)
    this.attr('aria-label', 'Context menu')
  }
}
