import { CommandPalette } from './command-palette.js'

export class EditorMentionMenu extends CommandPalette {
  constructor(users, options) {
    super(users, options)
    this.attr('aria-label', 'Mention a user')
  }
}
