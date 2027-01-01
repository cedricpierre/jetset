import type { Content } from '../../dist/index.js'
import { CommandPalette } from './command-palette.js'

export class EditorMentionMenu<T extends { label: Content }> extends CommandPalette<T> {
  constructor(users: readonly T[], options?: { onSelect?: (command: T) => void }) {
    super(users, options)
    this.attr('aria-label', 'Mention a user')
  }
}
