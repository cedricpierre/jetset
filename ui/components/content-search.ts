import type { Content } from '../../dist/index.js'
import { CommandPalette } from './command-palette.js'

export class ContentSearch<T extends { label: Content }> extends CommandPalette<T> {
  constructor(items: readonly T[], options?: { onSelect?: (command: T) => void }) {
    super(items, options)
    this.attr('aria-label', 'Search documentation')
  }
}
