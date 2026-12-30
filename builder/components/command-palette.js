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
            .style(ui.navigation.item)
            .on('click', () => onSelect?.(command)),
        ),
      ],
      'section',
    )
    this.attr('role', 'dialog').attr('aria-label', 'Command palette')
    this.style({
      ...ui.overlay.panel,
      display: 'grid',
      gap: '0.4rem',
    })
  }
}
