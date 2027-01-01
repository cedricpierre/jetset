import type { Content } from '../../dist/index.js'
import { CommandPalette } from './command-palette.js'

export class ChatPalette<T extends { label: Content }> extends CommandPalette<T> {
  constructor(commands: readonly T[], options?: { onSelect?: (command: T) => void }) {
    super(commands, options)
    this.attr('aria-label', 'Chat commands')
  }
}
