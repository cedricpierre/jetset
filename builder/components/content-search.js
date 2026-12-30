import { CommandPalette } from './command-palette.js'

export class ContentSearch extends CommandPalette {
  constructor(items, options) {
    super(items, options)
    this.attr('aria-label', 'Search documentation')
  }
}
