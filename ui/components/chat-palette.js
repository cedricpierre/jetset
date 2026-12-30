import { CommandPalette } from './command-palette.js'

export class ChatPalette extends CommandPalette {
  constructor(commands, options) {
    super(commands, options)
    this.attr('aria-label', 'Chat commands')
  }
}
