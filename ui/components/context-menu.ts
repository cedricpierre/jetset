import { DropdownMenu, type DropdownMenuItem } from './dropdown-menu.js'

export class ContextMenu<T extends DropdownMenuItem> extends DropdownMenu<T> {
  constructor(items: readonly T[]) {
    super('More actions', items)
    this.attr('aria-label', 'Context menu')
  }
}
