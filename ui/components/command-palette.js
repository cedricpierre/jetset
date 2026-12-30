import { Box } from '../../dist/index.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class CommandPalette extends Box {
  constructor(commands, { onSelect } = {}) {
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
