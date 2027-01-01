import { Box, type Content } from '../../dist/index.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class CommandPalette<T extends { label: Content }> extends Box {
  constructor(commands: readonly T[], { onSelect }: { onSelect?: (command: T) => void } = {}) {
    super(
      [
        new TextInput('command', '', {
          placeholder: 'Search commands…',
        }),
        ...commands.map((command) =>
          new Box(command.label, 'button')
            .class(ui.tw.navigation.item)
            .on('click', () => onSelect?.(command)),
        ),
      ],
      'section',
    )
    this.attr('role', 'dialog').attr('aria-label', 'Command palette')
    this.class(ui.tw.commandPalette)
  }
}
