import { Box } from '../../dist/index.js'
import { Chip } from './chip.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class InputTags extends Box {
  constructor(name, tags = [], onAdd) {
    super([
      ...tags.map((tag) => new Chip(tag)),
      new TextInput(name, '', {
        placeholder: 'Add a tag',
      }).on('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          onAdd?.(event.target.value)
        }
      }),
    ])
    this.style({
      ...ui.field.base,
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '0.4rem',
    })
  }
}
