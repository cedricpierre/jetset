import { Box, type Content, reactive, toValue, type Value } from '../../dist/index.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class CommandPalette<T extends { label: Content; searchText?: Value<string> }> extends Box {
  constructor(commands: readonly T[], { onSelect }: { onSelect?: (command: T) => void } = {}) {
    const query = reactive('')
    const input = new TextInput('command', query, {
      placeholder: 'Search commands…',
    }).attr('aria-label', 'Search commands')
    super(
      [
        input,
        ...commands.map((command) =>
          new Box(command.label, 'button')
            .attr('type', 'button')
            .attr('hidden', () => {
              const label = toValue(command.searchText ?? command.label)
              const text =
                typeof label === 'string' || typeof label === 'number' ? String(label) : ''
              return text.toLowerCase().includes(query.value.trim().toLowerCase()) ? null : ''
            })
            .class(ui.tw.navigation.item)
            .on('click', () => onSelect?.(command)),
        ),
      ],
      'section',
    )
    this.attr('role', 'dialog').attr('aria-label', 'Command palette')
    this.class(ui.tw.commandPalette)
    this.on('keydown', (event) => {
      if (event.isComposing) return
      const visible = Array.from(
        this.element?.querySelectorAll<HTMLButtonElement>(':scope > button:not([hidden])') ?? [],
      )
      const index = visible.findIndex((button) => button === event.target)
      if (event.target === input.element && event.key === 'Enter') {
        event.preventDefault()
        visible[0]?.click()
      } else if (event.key === 'ArrowDown' && (event.target === input.element || index >= 0)) {
        event.preventDefault()
        visible[index + 1]?.focus()
      } else if (event.key === 'ArrowUp' && index >= 0) {
        event.preventDefault()
        if (index === 0) input.element?.focus()
        else visible[index - 1]?.focus()
      }
    })
  }
}
