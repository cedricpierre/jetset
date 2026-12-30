import { CommandPalette } from './command-palette.js'

export class EditorSuggestionMenu extends CommandPalette {
  constructor(items, options) {
    super(items, options)
    this.attr('aria-label', 'Editor suggestions')
  }
}
